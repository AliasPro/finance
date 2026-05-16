import { HttpUtils } from "../../utils/http-utils";
import { UrlUtils } from "../../utils/url-utils";

export class IncomeDelete {
    private openNewRoute: (url: string) => Promise<void>;

    constructor(openNewRoute: (url: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;

        //Достаем id пользователя из url адреса
        const id = UrlUtils.getUrlParam('id');

        if (!id) {
            this.openNewRoute('/');
            return;
        }

        this.deleteIncome(id).then();
    }


    private async deleteIncome(id: string): Promise<void> {
        //request
        const result = await HttpUtils.request('/categories/income/' + id, 'DELETE', true);

        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }


        if (result.error || !result.response || (result.response && result.response.error)) {
            return alert('Возникла ошибка при удалении категории дохода');
        }

        return this.openNewRoute('/income');
    }
}