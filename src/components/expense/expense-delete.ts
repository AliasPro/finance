import { HttpUtils } from "../../utils/http-utils";
import { UrlUtils } from "../../utils/url-utils";

export class ExpenseDelete {
    private openNewRoute: (url: string) => Promise<void>;

    constructor(openNewRoute: (url: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;

        //Достаем id пользователя из url адреса
        const id = UrlUtils.getUrlParam('id');

        if (!id) {
            this.openNewRoute('/');
            return;
        }

        this.deleteExpense(id).then();
    }


    private async deleteExpense(id: string): Promise<void> {
        //request
        const result = await HttpUtils.request('/categories/expense/' + id, 'DELETE', true);

        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }


        if (result.error || !result.response || (result.response && result.response.error)) {
            return alert('Возникла ошибка при удалении категории расхода');
        }

        return this.openNewRoute('/expense');
    }
}