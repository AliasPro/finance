import type { Category } from "../../types/category.type";
import { HttpUtils } from "../../utils/http-utils";
import { UrlUtils } from "../../utils/url-utils";


export class IncomeEdit {
    private openNewRoute: (url: string) => Promise<void>;
    private incomeEditInputElement!: HTMLInputElement;
    private incomeOriginalData!: Category;

    constructor(openNewRoute: (url: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;

        //Достаем id пользователя из url адреса
        const id = UrlUtils.getUrlParam('id');

        if (!id) {
            this.openNewRoute('/');
            return;
        }

        const updateButton = document.getElementById('updateButton');
        if (updateButton) {
            updateButton.addEventListener('click', this.updateIncome.bind(this));
        }

        this.incomeEditInputElement = document.getElementById('incomeEditInput') as HTMLInputElement;

        this.init(id).then();
    }


    private async init(id: string): Promise<void> {
        const incomeData = await this.getIncome(id);
        if (incomeData) {
            this.showIncome(incomeData);
        }
    }


    private async getIncome(id: string): Promise<Category | null> {
        const result = await HttpUtils.request('/categories/income/' + id);

        if (result.redirect) {
            this.openNewRoute(result.redirect);
            return null;
        }

        if (result.error || !result.response || (result.response && result.response.error)) {
            alert('Возникла ошибка при запросе дохода');
            return null;
        }


        // incomeOriginalData - изначальные данные дохода
        this.incomeOriginalData = result.response;
        return result.response;

    }


    private showIncome(income: Category): void {
        //Подгружаем инфу в ИНПУТ - категорию дохода
        this.incomeEditInputElement.value = this.incomeOriginalData.title;
    }


   private async updateIncome(e:Event):Promise<void> {
        e.preventDefault();

        //В changedData объекте находятся отредактированные данные дохода
        const changedData:Partial<Category> = {};

        //Поле категории дохода
        if (this.incomeEditInputElement.value !== this.incomeOriginalData.title) {
            changedData.title = this.incomeEditInputElement.value;
        }

        //Object.keys(changedData) - проверит по ключам есть ли в объекте поле c категорией дохода, то есть проверка
        //что у нас объект не пустой!!! и только тогда отправляем запрос с изменениями на бэкенд!!!

        if (Object.keys(changedData).length > 0) {
            //request
            const result = await HttpUtils.request('/categories/income/' + this.incomeOriginalData.id, 'PUT', true, changedData);

            if (result.redirect) {
                return this.openNewRoute(result.redirect);
            }

            if (result.error || !result.response || (result.response && result.response.error)) {
                console.log(result.response.message)
                return alert('Возникла ошибка при изменении данных категории дохода');
            }

            return this.openNewRoute('/income');
        }
    }
}