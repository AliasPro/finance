import { HttpUtils } from "../../utils/http-utils";

export class SignUp {
    private openNewRoute: (url: string) => Promise<void>;
    private nameElement!: HTMLInputElement;
    private nameErrorElement!: HTMLElement;
    private lastNameElement!: HTMLInputElement;
    private lastNameErrorElement!: HTMLElement;
    private emailElement!: HTMLInputElement;
    private emailErrorElement!: HTMLElement;
    private passwordElement!: HTMLInputElement;
    private passwordErrorElement!: HTMLElement;
    private passwordRepeatElement!: HTMLInputElement;
    private passwordRepeatErrorElement!: HTMLElement;
    private rememberMeElement!: HTMLInputElement;
    private commonErrorElement!: HTMLElement;


    constructor(openNewRoute: (url: string) => Promise<void>) {

        this.openNewRoute = openNewRoute;


        this.nameElement = document.getElementById('name') as HTMLInputElement;
        this.nameErrorElement = document.getElementById('name-error') as HTMLElement;
        this.lastNameElement = document.getElementById('last-name') as HTMLInputElement;
        this.lastNameErrorElement = document.getElementById('last-name-error') as HTMLElement;
        this.emailElement = document.getElementById('email') as HTMLInputElement;
        this.emailErrorElement = document.getElementById('email-error') as HTMLElement;
        this.passwordElement = document.getElementById('password') as HTMLInputElement;
        this.passwordErrorElement = document.getElementById('password-error') as HTMLElement;
        this.passwordRepeatElement = document.getElementById('password-repeat') as HTMLInputElement;
        this.passwordRepeatErrorElement = document.getElementById('password-repeat-error') as HTMLElement;
        this.rememberMeElement = document.getElementById('remember-me') as HTMLInputElement;
        this.commonErrorElement = document.getElementById('common-error') as HTMLElement;

        const processButton = document.getElementById('process-button');
        if (processButton) {
            processButton.addEventListener('click', this.signUp.bind(this));
        }
    }

    private validateForm(): boolean {
        let isValid = true;

        if (this.nameElement.value && this.nameElement.value.match(/^[А-ЯЁ][а-яё]+$/)) {
            this.nameErrorElement.style.display = 'none';
        } else {
            this.nameErrorElement.style.display = 'block';
            isValid = false;
        }

        if (this.lastNameElement.value && this.lastNameElement.value.match(/^[А-ЯЁ][а-яё]+$/)) {
            this.lastNameErrorElement.style.display = 'none';
        } else {
            this.lastNameErrorElement.style.display = 'block';
            isValid = false;
        }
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

        if (this.passwordRepeatElement.value && this.passwordRepeatElement.value === this.passwordElement.value) {
            this.passwordRepeatErrorElement.style.display = 'none';
        } else {
            this.passwordRepeatErrorElement.style.display = 'block';
            isValid = false;
        }

        return isValid;
    }

    private async signUp(): Promise<void> {
        this.commonErrorElement.style.display = 'none'

        if (this.validateForm()) {
            //request
            const result = await HttpUtils.request('/signup', 'POST', false, {
                name: this.nameElement.value,
                lastName: this.lastNameElement.value,
                email: this.emailElement.value,
                password: this.passwordElement.value,
                passwordRepeat: this.passwordRepeatElement.value,
            });

            // Переход на страницу-логина для дальнейшего входа в систему и для получения accessToken и refreshToken согласно ответу бекенда
            //тк со страницы регистрации accessToken и refreshToken мы не получаем от бекенда, а получаем их только после логина
            this.openNewRoute('/login');

        }
    }
}