import type { LoginResponse } from "../../types/login-response.type";
import { AuthUtils } from "../../utils/auth-utils";
import { HttpUtils } from "../../utils/http-utils";

export class Login {
    private openNewRoute: (url: string) => Promise<void>;
    private emailElement!: HTMLInputElement;
    private emailErrorElement!: HTMLElement;
    private passwordElement!: HTMLInputElement;
    private passwordErrorElement!: HTMLElement;
    private rememberMeElement!: HTMLInputElement;
    private commonErrorElement!: HTMLElement;

    constructor(openNewRoute: (url: string) => Promise<void>) {

        this.openNewRoute = openNewRoute;

        //Если пользователь уже имеет accessToken, т.е он залогинен, то переводим его на главную стр. дашборда
        if (AuthUtils.getAuthInfo(AuthUtils.accessTokenKey)) {
            this.openNewRoute('/');
            return;
        }


        this.emailElement = document.getElementById('email') as HTMLInputElement;
        this.emailErrorElement = document.getElementById('email-error') as HTMLElement;
        this.passwordElement = document.getElementById('password') as HTMLInputElement;
        this.passwordErrorElement = document.getElementById('password-error') as HTMLElement;
        this.rememberMeElement = document.getElementById('remember-me') as HTMLInputElement;
        this.commonErrorElement = document.getElementById('common-error') as HTMLElement;

        const processButton = document.getElementById('process-button');
        if (processButton) {
            processButton.addEventListener('click', this.login.bind(this));
        }
    }

    private validateForm(): boolean {
        let isValid = true;

        if (this.emailElement.value && this.emailElement.value.match(/^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/)) {
            this.emailErrorElement.style.display = 'none';
        } else {
            this.emailErrorElement.style.display = 'block';
            isValid = false;
        }

        if (this.passwordElement.value && this.passwordElement.value.match(/^(?=.*[A-Z])(?=.*\d)[A-Za-z\d]{8,}$/)) {
            this.passwordErrorElement.style.display = 'none';
        } else {
            this.passwordErrorElement.style.display = 'block';
            isValid = false;
        }

        return isValid;
    }


    private async login(): Promise<void> {
        this.commonErrorElement.style.display = 'none'
        if (!this.validateForm()) {
            return;
        }

        const result = await HttpUtils.request('/login', 'POST', false, {
            email: this.emailElement.value,
            password: this.passwordElement.value,
            rememberMe: this.rememberMeElement.checked,
        });

        const response = result.response as LoginResponse;

        if (result.error || !response || !response.tokens?.accessToken || !response.user?.name) {
            this.commonErrorElement.style.display = 'block';
            return;
        }

        AuthUtils.setAuthInfo(response.tokens.accessToken, response.tokens.refreshToken, {
            id: response.user.id,
            name: response.user.name,
            lastName: response.user.lastName,
            email: response.user.email,
        });

        await this.openNewRoute('/');
    }
}