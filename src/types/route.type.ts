export type RouteType = {
    route: string,
    load(): void,
    title?: string,
    filePathTemplate?: string,
    useLayout?: string,
    styles?: string[],
    scripts?: string[]
}