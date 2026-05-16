import config from "../config/config";
import type { RequestResult } from "../types/request-result.type";
import { AuthUtils } from "./auth-utils";


export class HttpUtils {
    static async request(
        url: string,
        method: string = 'GET',
        useAuth: boolean = true,
        body: any = null): Promise<RequestResult> {

        const result: RequestResult = {
            error: false,
            response: null,
        };

        const params: RequestInit = {
            method: method,
            headers: {
                'Content-type': 'application/json',
                'Accept': 'application/json',
            },
        };

        let token: string | null = null;

        if (useAuth) {
            token = AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) as string | null;
            if (token) {
                (params.headers as Record<string, string>)['x-auth-token'] = token;
            }
        }


        if (body) {
            params.body = JSON.stringify(body);
        }

        let response = null;
        try {
            response = await fetch(config.api + url, params);
            result.response = await response.json();
        } catch (e) {
            result.error = true;
            return result;
        }

        if (response.status < 200 || response.status >= 300) {
            result.error = true;
            if (useAuth && response.status === 401) {
                if (!token) {
                    //1-токена нет
                    result.redirect = '/login';
                } else {
                    //2-токен устарел либо невалидный (нужно обновить)
                    const updateTokenResult = await AuthUtils.updateRefreshToken();
                    if (updateTokenResult) {
                        //Делаем запрос повторно
                        return this.request(url, method, useAuth, body);
                    } else {
                        result.redirect = '/login';
                    }

                }
            }
        }
        return result;
    }
}