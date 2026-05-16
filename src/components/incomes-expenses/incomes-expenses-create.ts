import type { Category } from "../../types/category.type";
import { HttpUtils } from "../../utils/http-utils";
import { UrlUtils } from "../../utils/url-utils";
import { Balance } from "../balance/balance";


export class IncomesExpensesCreate {
    private openNewRoute: (url: string) => Promise<void>;
    private balance: Balance;
    private typeSelectElement!: HTMLSelectElement;
    private categorySelectElement!: HTMLSelectElement;
    private amountInputElement!: HTMLInputElement;
    private dateInputElement!: HTMLInputElement;
    private commentInputElement!: HTMLInputElement;
    private amountErrorElement!: HTMLElement;
    private dateErrorElement!: HTMLElement;
    private commentErrorElement!: HTMLElement;

    constructor(openNewRoute: (url: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;
        this.balance = new Balance(openNewRoute);
        const urlType = UrlUtils.getUrlParam('type');
        this.typeSelectElement = document.getElementById('typeSelect') as HTMLSelectElement;
        this.categorySelectElement = document.getElementById('categorySelect') as HTMLSelectElement;
        this.amountInputElement = document.getElementById('amountInput') as HTMLInputElement;
        this.dateInputElement = document.getElementById('dateInput') as HTMLInputElement;
        this.commentInputElement = document.getElementById('commentInput') as HTMLInputElement;
        this.amountErrorElement = document.getElementById('amountError') as HTMLElement;
        this.dateErrorElement = document.getElementById('dateError') as HTMLElement;
        this.commentErrorElement = document.getElementById('commentError') as HTMLElement;

        // Устанавливаем тип в select
        if (urlType === 'expense') {
            this.typeSelectElement.value = 'expense';
        } else if (urlType === 'income') {
            this.typeSelectElement.value = 'income';
        }
        this.getCategories(this.typeSelectElement.value).then();

        this.typeSelectElement.addEventListener('change', this.onTypeChange.bind(this));

        const createButton = document.getElementById('createButton');
        if (createButton) {
            createButton.addEventListener('click', this.saveIncomesExpenses.bind(this));
        }
    }

    private async onTypeChange(): Promise<void> {
        const selectedType = this.typeSelectElement.value;
        if (selectedType === 'income') {
            await this.getCategories('income');
        } else if (selectedType === 'expense') {
            await this.getCategories('expense');
        }
    }

    private async getCategories(type: string): Promise<void> {
        const result = await HttpUtils.request(`/categories/${type}`);

        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }

        if (result.error || !result.response) {
            return
            // alert(`Возникла ошибка при запросе категорий ${type === 'income' ? 'доходов' : 'расходов'}`);
        }

        this.categorySelectElement.innerHTML = ''; // Очищаем предыдущие опции

        const categories: Category[] = result.response;
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = String(category.id);
            option.innerText = category.title;
            this.categorySelectElement.appendChild(option);
        });
    }


    private validateForm(): boolean {
        let isValid = true;

        if (this.amountInputElement.value) {
            this.amountErrorElement.style.display = 'none';
        } else {
            this.amountErrorElement.style.display = 'block';
            isValid = false;
        }

        if (this.dateInputElement.value) {
            this.dateErrorElement.style.display = 'none';
        } else {
            this.dateErrorElement.style.display = 'block';
            isValid = false;
        }

        if (this.commentInputElement.value) {
            this.commentErrorElement.style.display = 'none';
        } else {
            this.commentErrorElement.style.display = 'block';
            isValid = false;
        }

        return isValid;
    }

    private async saveIncomesExpenses(e: Event): Promise<void> {
        e.preventDefault();

        if (this.validateForm()) {
            const createData = {
                type: this.typeSelectElement.value,
                amount: parseInt(this.amountInputElement.value),
                date: this.dateInputElement.value,
                category_id: Number(this.categorySelectElement.value),
                comment: this.commentInputElement.value,
            };

            const result = await HttpUtils.request('/operations', 'POST', true, createData);

            if (result.redirect) {
                return this.openNewRoute(result.redirect);
            }

            if (result.error || !result.response || (result.response && result.response.error)) {
                return alert('Возникла ошибка при создании расхода/дохода');
            }

            // Обновляем баланс после успешного создания
            await this.balance.updateBalance();

            return this.openNewRoute('/incomes-expenses');
        }
    }
}