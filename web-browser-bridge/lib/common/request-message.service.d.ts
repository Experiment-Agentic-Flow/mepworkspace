/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { MessageHandler } from './message-handler';
import * as ɵngcc0 from '@angular/core';
export declare abstract class RequestMessageService {
    protected abstract messageHandler: MessageHandler;
    /**
     * Sends a request from JS to .NET or Vice Versa
     * @param method The name of the method to send the request to
     * @param params the parameters to pass with the request
     */
    sendRequest(method: string, params?: any): any;
    private parseResponse;
    private createRequest;
    static ɵfac: ɵngcc0.ɵɵFactoryDef<RequestMessageService, never>;
}

//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicmVxdWVzdC1tZXNzYWdlLnNlcnZpY2UuZC50cyIsInNvdXJjZXMiOlsicmVxdWVzdC1tZXNzYWdlLnNlcnZpY2UuZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQTs7Ozs7QUFJQTs7Ozs7Ozs7Ozs7QUFVQSIsInNvdXJjZXNDb250ZW50IjpbIi8qIVxuICogQ29weXJpZ2h0IChjKSBUcmltYmxlIEluYy4gQWxsIHJpZ2h0cyByZXNlcnZlZFxuICovXG5pbXBvcnQgeyBNZXNzYWdlSGFuZGxlciB9IGZyb20gJy4vbWVzc2FnZS1oYW5kbGVyJztcbmV4cG9ydCBkZWNsYXJlIGFic3RyYWN0IGNsYXNzIFJlcXVlc3RNZXNzYWdlU2VydmljZSB7XG4gICAgcHJvdGVjdGVkIGFic3RyYWN0IG1lc3NhZ2VIYW5kbGVyOiBNZXNzYWdlSGFuZGxlcjtcbiAgICAvKipcbiAgICAgKiBTZW5kcyBhIHJlcXVlc3QgZnJvbSBKUyB0byAuTkVUIG9yIFZpY2UgVmVyc2FcbiAgICAgKiBAcGFyYW0gbWV0aG9kIFRoZSBuYW1lIG9mIHRoZSBtZXRob2QgdG8gc2VuZCB0aGUgcmVxdWVzdCB0b1xuICAgICAqIEBwYXJhbSBwYXJhbXMgdGhlIHBhcmFtZXRlcnMgdG8gcGFzcyB3aXRoIHRoZSByZXF1ZXN0XG4gICAgICovXG4gICAgc2VuZFJlcXVlc3QobWV0aG9kOiBzdHJpbmcsIHBhcmFtcz86IGFueSk6IGFueTtcbiAgICBwcml2YXRlIHBhcnNlUmVzcG9uc2U7XG4gICAgcHJpdmF0ZSBjcmVhdGVSZXF1ZXN0O1xufVxuIl19