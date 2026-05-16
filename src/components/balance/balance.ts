import { HttpUtils } from "../../utils/http-utils";

type BalanceCallback = (newBalance: number) => void;

// Создаем глобальный объект для хранения подписчиков
const balanceSubscribers: BalanceCallback[] = [];

// Функция для обновления баланса на всех страницах
export async function refreshBalance(): Promise<number> {
    try {
        const result = await HttpUtils.request('/balance');
        if (!result.error && result.response) {
            const newBalance = result.response.balance || 0;
            // Уведомляем всех подписчиков
            balanceSubscribers.forEach(callback => callback(newBalance));
            return newBalance;
        }
    } catch (error) {
        console.error('Ошибка обновления баланса:', error);
    }
    return 0;
}

export class Balance {
    private openNewRoute: (url: string) => Promise<void>;
    private balanceElement: HTMLElement | null;
    private balanceAmountElement: HTMLElement | null;

    constructor(openNewRoute: (url: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;
        this.balanceElement = document.getElementById('balance');
        this.balanceAmountElement = null;

        if (this.balanceElement) {
            this.balanceAmountElement = this.balanceElement.querySelector('.fw-bold');
        }

        // Подписываемся на обновления баланса
        balanceSubscribers.push((newBalance) => {
            this.setBalanceValue(newBalance);
        });

        // Загружаем начальный баланс
        this.updateBalance();
    }

    async updateBalance(): Promise<void> {
        try {
            const result = await HttpUtils.request('/balance');

            if (result.redirect && this.openNewRoute) {
                return this.openNewRoute(result.redirect);
            }

            if (result.error || !result.response) {
                this.setBalanceValue(0);
                return;
            }

            const balance = result.response.balance || 0;
            this.setBalanceValue(balance);

        } catch (error) {
            this.setBalanceValue(0);
        }
    }

    setBalanceValue(value: number): void {
        if (this.balanceAmountElement) {
            this.balanceAmountElement.innerText = `${value}$`;
        }
    }
}