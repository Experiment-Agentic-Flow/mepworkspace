export declare class SettingsDispatcher<S extends object> implements ProxyHandler<S> {
    settings: S;
    private listeners;
    subscribe(p: string, listener: (value: any) => void): void;
    unsubscribe(p: string, listener: (value: any) => void): void;
    constructor(settings: S);
    set(settings: S, p: string, value: any): boolean;
}
