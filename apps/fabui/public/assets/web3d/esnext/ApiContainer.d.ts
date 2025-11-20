export declare class ApiContainer<T> {
    [name: string]: T | ((type: new (...params: any) => T) => T);
    get<TT>(type: new (...params: any) => TT): TT | undefined;
}
