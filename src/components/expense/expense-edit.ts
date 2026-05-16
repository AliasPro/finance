import type { Category } from "../../types/category.type";
import { HttpUtils } from "../../utils/http-utils";
import { UrlUtils } from "../../utils/url-utils";


export class ExpenseEdit {
    private openNewRoute: (url: string) => Promise<void>;
    private expenseEditInputElement!: HTMLInputElement;
    private expenseOriginalData!: Category;


    constructor(openNewRoute: (url: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;

        //Достаем id пользователя из url адреса
        const id = UrlUtils.getUrlParam('id');

        if (!id) {
            this.openNewRoute('/');
            return;
        }
        const updateButton = document.getElementById('updateButton')
        if (updateButton) {
            updateButton.addEventListener('click', this.updateExpense.bind(this));

        }

        this.expenseEditInputElement = document.getElementById('expenseEditInput') as HTMLInputElement;

        this.init(id).then();
    }


    private async init(id: string): Promise<void> {
        const expenseData = await this.getExpense(id);
        if (expenseData) {
            this.showExpense(expenseData);
        }
    }


    private async getExpense(id: string): Promise<Category | null> {
        const result = await HttpUtils.request('/categories/expense/' + id);

        if (result.redirect) {
            this.openNewRoute(result.redirect);
            return null;
        }

        if (result.error || !result.response || (result.response && result.response.error)) {
            alert('Возникла ошибка при запросе дохода');
            return null;
        }

        // expenseOriginalData - изначальные данные расхода
        this.expenseOriginalData = result.response;
        return result.response;
    }


    private showExpense(expense: Category): void {
        //Подгружаем инфу в ИНПУТ - категорию расхода
        this.expenseEditInputElement.value = this.expenseOriginalData.title;
    }


    private async updateExpense(e: Event): Promise<void> {
        e.preventDefault();

        //В changedData объекте находятся отредактированные данные расхода
        const changedData: Partial<Category> = {};

        //Поле категории расхода
        if (this.expenseEditInputElement.value !== this.expenseOriginalData.title) {
            changedData.title = this.expenseEditInputElement.value;
        }

        //Object.keys(changedData) - проверит по ключам есть ли в объекте поле c категорией расхода, то есть проверка
        //что у нас объект не пустой!!! и только тогда отправляем запрос с изменениями на бэкенд!!!

        if (Object.keys(changedData).length > 0) {
            //request
            const result = await HttpUtils.request('/categories/expense/' + this.expenseOriginalData.id, 'PUT', true, changedData);

            if (result.redirect) {
                return this.openNewRoute(result.redirect);
            }

            if (result.error || !result.response || (result.response && result.response.error)) {
                console.log(result.response.message)
                return alert('Возникла ошибка при изменении данных категории расхода');
            }

            await this.openNewRoute('/expense');
        }
    }
}