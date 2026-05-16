import type { Category } from "../../types/category.type";
import type { OperationData } from "../../types/operation-data.type";
import { HttpUtils } from "../../utils/http-utils";
import { UrlUtils } from "../../utils/url-utils";
import { Balance } from "../balance/balance";

export class IncomesExpensesEdit {
    private openNewRoute: (url: string) => Promise<void>;
    private balance: Balance;
    private id: string | null = null;
    private incomesExpensesOriginalData: OperationData | null = null;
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

        const id = UrlUtils.getUrlParam('id');

        if (!id) {
            this.openNewRoute('/');
            return;
        }

        this.id = id;
        this.incomesExpensesOriginalData = null;

        this.typeSelectElement = document.getElementById('typeSelect') as HTMLSelectElement;
        this.categorySelectElement = document.getElementById('categorySelect') as HTMLSelectElement;
        this.amountInputElement = document.getElementById('amountInput') as HTMLInputElement;
        this.dateInputElement = document.getElementById('dateInput') as HTMLInputElement;
        this.commentInputElement = document.getElementById('commentInput') as HTMLInputElement;
        this.amountErrorElement = document.getElementById('amountError') as HTMLElement;
        this.dateErrorElement = document.getElementById('dateError') as HTMLElement;
        this.commentErrorElement = document.getElementById('commentError') as HTMLElement;

        const updateButton = document.getElementById('updateButton');
        if (updateButton) {
            updateButton.addEventListener('click', this.updateIncomesExpenses.bind(this));
        }

        this.init(id).then();
    }

    private async init(id: string): Promise<void> {
        const orderData = await this.getIncomesExpenses(id);
        if (orderData) {
            this.showInfo(orderData);
            await this.updateCategories(orderData.type, orderData.category);
        }
    }

    private async updateCategories(type: string, category: string): Promise<void> {
        if (type === 'income') {
            await this.getIncomesCategory(category);
        } else if (type === 'expense') {
            await this.getExpensesCategory(category);
        }
    }

    private async getIncomesExpenses(id: string): Promise<OperationData | null> {
        const result = await HttpUtils.request('/operations/' + id);

        if (result.redirect) {
            this.openNewRoute(result.redirect);
            return null;
        }

        if (result.error || !result.response || (result.response && result.response.error)) {
            console.log(result.response?.message);
            return null;
        }

        this.incomesExpensesOriginalData = result.response;
        return result.response;
    }

    private async getIncomesCategory(currentCategoryTitle: string): Promise<void> {
        const result = await HttpUtils.request('/categories/income');

        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }

        if (result.error || !result.response || (result.response && result.response.error)) {
            console.log(result.response?.message);
            return;
        }

        this.CategorySelect(result.response, currentCategoryTitle);
    }

    private async getExpensesCategory(currentCategoryTitle: string): Promise<void> {
        const result = await HttpUtils.request('/categories/expense');

        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }

        if (result.error || !result.response || (result.response && result.response.error)) {
            console.log(result.response?.message);
            return;
        }

        this.CategorySelect(result.response, currentCategoryTitle);
    }

    private CategorySelect(categories: Category[], currentCategoryTitle: string): void {
        this.categorySelectElement.innerHTML = '';

        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = String(category.id);
            option.innerText = category.title;
            if (currentCategoryTitle === category.title) {
                option.selected = true;
            }
            this.categorySelectElement.appendChild(option);
        });
    }

    private showInfo(info: OperationData): void {
        this.typeSelectElement.value = info.type;
        this.amountInputElement.value = String(info.amount);
        this.dateInputElement.value = info.date;
        this.commentInputElement.value = info.comment || '';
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

    private async updateIncomesExpenses(e: Event): Promise<void> {
        e.preventDefault();

        if (!this.validateForm()) {
            return;
        }

        if (!this.incomesExpensesOriginalData) {
            alert('Данные операции не загружены');
            return;
        }

        // Отправляем ВСЕ данные
        const updateData = {
            type: this.typeSelectElement.value,
            category_id: Number(this.categorySelectElement.value),
            amount: parseInt(this.amountInputElement.value),
            date: this.dateInputElement.value,
            comment: this.commentInputElement.value
        };

        console.log('Sending update data:', updateData);

        const result = await HttpUtils.request('/operations/' + this.incomesExpensesOriginalData.id, 'PUT', true, updateData);

        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }

        if (result.error || !result.response) {
            alert('Возникла ошибка при редактировании данных дохода/расхода');
            return;
        }

        await this.balance.updateBalance();
        await this.openNewRoute('/incomes-expenses');
    }
}