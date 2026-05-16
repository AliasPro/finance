import { HttpUtils } from "../../utils/http-utils";
import { UrlUtils } from "../../utils/url-utils";
import { Balance } from "../balance/balance";

export class IncomesExpensesDelete {
    private openNewRoute: (url: string) => Promise<void>;
    private balance: Balance;

    constructor(openNewRoute: (url: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;
        this.balance = new Balance(openNewRoute);
        //Достаем id пользователя из url адреса
        const id = UrlUtils.getUrlParam('id');

        if (!id) {
            this.openNewRoute('/');
            return;
        }

        this.deleteIncomesExpenses(id).then();
    }


    private async deleteIncomesExpenses(id: string): Promise<void> {
        const result = await HttpUtils.request('/operations/' + id, 'DELETE', true);

        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }

        if (result.error || !result.response || (result.response && result.response.error)) {
            return alert('Возникла ошибка при удалении операции');
        }

        // Обновляем баланс после успешного удаления
        await this.balance.updateBalance();

        return this.openNewRoute('/incomes-expenses');
    }
}