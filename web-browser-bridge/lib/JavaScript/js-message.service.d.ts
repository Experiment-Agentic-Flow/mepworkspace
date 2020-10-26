/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { JsonRequest } from './json-request';
import * as ɵngcc0 from '@angular/core';
export declare class JsMessageService {
    constructor();
    private controller;
    private methods;
    /**
     * @internal
     * Registers provided controller to the Browser object, so it can be acced by .NET
     * @param controller the controller to register.
     */
    registerController(controller: any): void;
    /**
     * @internal
     */
    handleRequest(request: JsonRequest): any;
    static ɵfac: ɵngcc0.ɵɵFactoryDef<JsMessageService, never>;
}

//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoianMtbWVzc2FnZS5zZXJ2aWNlLmQudHMiLCJzb3VyY2VzIjpbImpzLW1lc3NhZ2Uuc2VydmljZS5kLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBOzs7OztBQUlBOzs7Ozs7Ozs7Ozs7Ozs7QUFjQSIsInNvdXJjZXNDb250ZW50IjpbIi8qIVxuICogQ29weXJpZ2h0IChjKSBUcmltYmxlIEluYy4gQWxsIHJpZ2h0cyByZXNlcnZlZFxuICovXG5pbXBvcnQgeyBKc29uUmVxdWVzdCB9IGZyb20gJy4vanNvbi1yZXF1ZXN0JztcbmV4cG9ydCBkZWNsYXJlIGNsYXNzIEpzTWVzc2FnZVNlcnZpY2Uge1xuICAgIGNvbnN0cnVjdG9yKCk7XG4gICAgcHJpdmF0ZSBjb250cm9sbGVyO1xuICAgIHByaXZhdGUgbWV0aG9kcztcbiAgICAvKipcbiAgICAgKiBAaW50ZXJuYWxcbiAgICAgKiBSZWdpc3RlcnMgcHJvdmlkZWQgY29udHJvbGxlciB0byB0aGUgQnJvd3NlciBvYmplY3QsIHNvIGl0IGNhbiBiZSBhY2NlZCBieSAuTkVUXG4gICAgICogQHBhcmFtIGNvbnRyb2xsZXIgdGhlIGNvbnRyb2xsZXIgdG8gcmVnaXN0ZXIuXG4gICAgICovXG4gICAgcmVnaXN0ZXJDb250cm9sbGVyKGNvbnRyb2xsZXI6IGFueSk6IHZvaWQ7XG4gICAgLyoqXG4gICAgICogQGludGVybmFsXG4gICAgICovXG4gICAgaGFuZGxlUmVxdWVzdChyZXF1ZXN0OiBKc29uUmVxdWVzdCk6IGFueTtcbn1cbiJdfQ==