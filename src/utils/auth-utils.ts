import config from "../config/config";
import type { AuthInfo } from "../types/auth-info.type";
import type { UserInfo } from "../types/user-info.type";

export class AuthUtils {

    static accessTokenKey: string = 'accessToken';
    static refreshTokenKey: string = 'refreshToken';
    static userInfoTokenKey: string = 'userInfo';

    static setAuthInfo(accessToken: string, refreshToken: string, userInfo: UserInfo | null = null): void {
        localStorage.setItem(this.accessTokenKey, accessToken);
        localStorage.setItem(this.refreshTokenKey, refreshToken);
        if (userInfo) {
            localStorage.setItem(this.userInfoTokenKey, JSON.stringify(userInfo));
        }
    }


    static removeAuthInfo(): void {
        localStorage.removeItem(this.accessTokenKey);
        localStorage.removeItem(this.refreshTokenKey);
        localStorage.removeItem(this.userInfoTokenKey);
    }


    static getAuthInfo(key?: string): string | null | AuthInfo {
        if (key && [this.accessTokenKey, this.refreshTokenKey, this.userInfoTokenKey].includes(key)) {
            return localStorage.getItem(key);
        } else if (!key) {
            return {
                accessToken: localStorage.getItem(this.accessTokenKey),
                refreshToken: localStorage.getItem(this.refreshTokenKey),
                userInfo: localStorage.getItem(this.userInfoTokenKey),
            };
        }
        return null;
    }


    static async updateRefreshToken(): Promise<boolean> {
        let result = false;
        const refreshToken = this.getAuthInfo(this.refreshTokenKey);
        if (refreshToken) {
            const response = await fetch(config.api + '/refresh', {
                method: 'POST',
                headers: {
                    'Content-type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({ refreshToken: refreshToken })
            });


            if (response && response.status === 200) {
                const tokens = await response.json();
                if (tokens && !tokens.error) {
                    this.setAuthInfo(tokens.tokens.accessToken, tokens.tokens.refreshToken);
                    result = true;
                }
            }
        }

        if (!result) {
            this.removeAuthInfo();
        }
        return result;
    }
}