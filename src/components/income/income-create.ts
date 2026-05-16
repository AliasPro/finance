import { HttpUtils } from "../../utils/http-utils";


export class IncomeCreate {
    private openNewRoute: (url: string) => Promise<void>;
    private incomeCreateInputElement!: HTMLInputElement;
    private incomeCreateErrorElement!: HTMLElement;

    constructor(openNewRoute: (url: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;


        const createButton = document.getElementById('createButton');
        if (createButton) {
            createButton.addEventListener('click', this.createIncome.bind(this));
        }

        this.incomeCreateInputElement = document.getElementById('incomeCreateInput') as HTMLInputElement;
        this.incomeCreateErrorElement = document.getElementById('income-create-error') as HTMLInputElement;
    }

    private validateForm(): boolean {
        let isValid = true;

        if (this.incomeCreateInputElement.value) {
            this.incomeCreateErrorElement.style.display = 'none';
        } else {
            this.incomeCreateErrorElement.style.display = 'block';
            isValid = false;
        }
        return isValid;
    }

    private async createIncome(e: Event): Promise<void> {
        e.preventDefault();

        if (this.validateForm()) {

            const createData = {
                title: this.incomeCreateInputElement.value,
            };

            //request
            const result = await HttpUtils.request('/categories/income', 'POST', true, createData);

            if (result.redirect) {
                return this.openNewRoute(result.redirect);
            }

            if (result.error || !result.response || (result.response && result.response.error)) {
                return alert('Возникла ошибка при создании категории дохода');
            }

            return this.openNewRoute('/income')
        }
    }
}