import { HttpUtils } from "../../utils/http-utils";


export class ExpenseCreate {
    private openNewRoute: (url: string) => Promise<void>;
    private expenseCreateInputElement!: HTMLInputElement;
    private expenseCreateErrorElement!: HTMLElement;

    constructor(openNewRoute: (url: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;

        const createButton = document.getElementById('createButton');
        if (createButton) {
            createButton.addEventListener('click', this.createExpense.bind(this));
        }
        this.expenseCreateInputElement = document.getElementById('expenseCreateInput') as HTMLInputElement;
        this.expenseCreateErrorElement = document.getElementById('expense-create-error') as HTMLInputElement;
    }

    private validateForm(): boolean {
        let isValid = true;

        if (this.expenseCreateInputElement.value) {
            this.expenseCreateErrorElement.style.display = 'none';
        } else {
            this.expenseCreateErrorElement.style.display = 'block';
            isValid = false;
        }
        return isValid;
    }

    private async createExpense(e: Event): Promise<void> {
        e.preventDefault();

        if (this.validateForm()) {

            const createData = {
                title: this.expenseCreateInputElement.value,
            };


            //request
            const result = await HttpUtils.request('/categories/expense', 'POST', true, createData);

            if (result.redirect) {
                return this.openNewRoute(result.redirect);
            }


            if (result.error || !result.response || (result.response && result.response.error)) {
                return alert('Возникла ошибка при создании категории расхода');
            }

            return this.openNewRoute('/expense')

        }
    }
}