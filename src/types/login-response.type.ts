export type LoginResponse={
    tokens: {
        accessToken: string;
        refreshToken: string;
    };
    user: {
        id: number;
        name: string;
        lastName: string;
        email: string;
    };
}