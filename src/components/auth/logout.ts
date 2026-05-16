import {AuthUtils} from "../../utils/auth-utils";
import {HttpUtils} from "../../utils/http-utils";

export class Logout {
        private openNewRoute: (url: string) => Promise<void>;

    constructor(openNewRoute:(url: string) => Promise<void>) {

        this.openNewRoute = openNewRoute;

        //Если у пользователя нет accessToken, т.е он не зареган, то переводим его на стр. логина
        if (!AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || !AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)) {
            this.openNewRoute('/login');
            return;
        }

        this.logout().then();
    }


    async logout() {
        //request
        await HttpUtils.request('/logout', 'POST', false, {
            refreshToken: AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey),
        });

        //При разлогине удаляем данные из localStorage
        AuthUtils.removeAuthInfo();

        //Переход на страницу логина
        this.openNewRoute('/login');
    }
}