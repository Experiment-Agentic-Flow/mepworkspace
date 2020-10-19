/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Injectable } from '@angular/core';
import * as i0 from "@angular/core";
export class RequestMessageService {
    /**
     * Sends a request from JS to .NET or Vice Versa
     * @param method The name of the method to send the request to
     * @param params the parameters to pass with the request
     */
    sendRequest(method, params = {}) {
        if (!this.messageHandler) {
            return null;
        }
        const request = this.createRequest(method, params);
        const response = this.messageHandler.sendRequest(request);
        const result = this.parseResponse(response);
        return result;
    }
    parseResponse(response) {
        const responseObject = JSON.parse(response);
        if (responseObject.error) {
            console.error(responseObject.error.message, responseObject);
            return null;
        }
        return responseObject.result;
    }
    createRequest(method, params) {
        const request = { jsonrpc: '2.0', method, params };
        const jsonRequestString = JSON.stringify(request);
        return jsonRequestString;
    }
}
RequestMessageService.ɵprov = i0.ɵɵdefineInjectable({ factory: function RequestMessageService_Factory() { return new RequestMessageService(); }, token: RequestMessageService, providedIn: "root" });
RequestMessageService.decorators = [
    { type: Injectable, args: [{
                providedIn: 'root'
            },] }
];
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicmVxdWVzdC1tZXNzYWdlLnNlcnZpY2UuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi8uLi9saWJzL3dlYi1icm93c2VyLWJyaWRnZS9zcmMvbGliL2NvbW1vbi9yZXF1ZXN0LW1lc3NhZ2Uuc2VydmljZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQTs7R0FFRztBQUVILE9BQU8sRUFBRSxVQUFVLEVBQUUsTUFBTSxlQUFlLENBQUM7O0FBTTNDLE1BQU0sT0FBZ0IscUJBQXFCO0lBR3pDOzs7O09BSUc7SUFDSSxXQUFXLENBQUMsTUFBYyxFQUFFLFNBQWMsRUFBRTtRQUNqRCxJQUFJLENBQUMsSUFBSSxDQUFDLGNBQWMsRUFBRTtZQUN0QixPQUFPLElBQUksQ0FBQztTQUNmO1FBQ0QsTUFBTSxPQUFPLEdBQUcsSUFBSSxDQUFDLGFBQWEsQ0FBQyxNQUFNLEVBQUUsTUFBTSxDQUFDLENBQUM7UUFFbkQsTUFBTSxRQUFRLEdBQUcsSUFBSSxDQUFDLGNBQWMsQ0FBQyxXQUFXLENBQUMsT0FBTyxDQUFDLENBQUM7UUFDMUQsTUFBTSxNQUFNLEdBQUcsSUFBSSxDQUFDLGFBQWEsQ0FBQyxRQUFRLENBQUMsQ0FBQztRQUU1QyxPQUFPLE1BQU0sQ0FBQztJQUNoQixDQUFDO0lBRU8sYUFBYSxDQUFDLFFBQWdCO1FBQ3BDLE1BQU0sY0FBYyxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsUUFBUSxDQUFDLENBQUM7UUFFNUMsSUFBSSxjQUFjLENBQUMsS0FBSyxFQUFFO1lBQ3hCLE9BQU8sQ0FBQyxLQUFLLENBQUMsY0FBYyxDQUFDLEtBQUssQ0FBQyxPQUFPLEVBQUUsY0FBYyxDQUFDLENBQUM7WUFDNUQsT0FBTyxJQUFJLENBQUM7U0FDYjtRQUVELE9BQU8sY0FBYyxDQUFDLE1BQU0sQ0FBQztJQUMvQixDQUFDO0lBRU8sYUFBYSxDQUFDLE1BQWMsRUFBRSxNQUFXO1FBQy9DLE1BQU0sT0FBTyxHQUFHLEVBQUUsT0FBTyxFQUFFLEtBQUssRUFBRSxNQUFNLEVBQUUsTUFBTSxFQUFFLENBQUM7UUFDbkQsTUFBTSxpQkFBaUIsR0FBVyxJQUFJLENBQUMsU0FBUyxDQUFDLE9BQU8sQ0FBQyxDQUFDO1FBRTFELE9BQU8saUJBQWlCLENBQUM7SUFDM0IsQ0FBQzs7OztZQXZDRixVQUFVLFNBQUM7Z0JBQ1YsVUFBVSxFQUFFLE1BQU07YUFDbkIiLCJzb3VyY2VzQ29udGVudCI6WyIvKiFcbiAqIENvcHlyaWdodCAoYykgVHJpbWJsZSBJbmMuIEFsbCByaWdodHMgcmVzZXJ2ZWRcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQGFuZ3VsYXIvY29yZSc7XG5pbXBvcnQgeyBNZXNzYWdlSGFuZGxlciB9IGZyb20gJy4vbWVzc2FnZS1oYW5kbGVyJztcblxuQEluamVjdGFibGUoe1xuICBwcm92aWRlZEluOiAncm9vdCdcbn0pXG5leHBvcnQgYWJzdHJhY3QgY2xhc3MgUmVxdWVzdE1lc3NhZ2VTZXJ2aWNlIHtcbiAgcHJvdGVjdGVkIGFic3RyYWN0IG1lc3NhZ2VIYW5kbGVyOiBNZXNzYWdlSGFuZGxlcjtcblxuICAvKipcbiAgICogU2VuZHMgYSByZXF1ZXN0IGZyb20gSlMgdG8gLk5FVCBvciBWaWNlIFZlcnNhXG4gICAqIEBwYXJhbSBtZXRob2QgVGhlIG5hbWUgb2YgdGhlIG1ldGhvZCB0byBzZW5kIHRoZSByZXF1ZXN0IHRvXG4gICAqIEBwYXJhbSBwYXJhbXMgdGhlIHBhcmFtZXRlcnMgdG8gcGFzcyB3aXRoIHRoZSByZXF1ZXN0XG4gICAqL1xuICBwdWJsaWMgc2VuZFJlcXVlc3QobWV0aG9kOiBzdHJpbmcsIHBhcmFtczogYW55ID0ge30pOiBhbnkge1xuICAgIGlmICghdGhpcy5tZXNzYWdlSGFuZGxlcikge1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gICAgY29uc3QgcmVxdWVzdCA9IHRoaXMuY3JlYXRlUmVxdWVzdChtZXRob2QsIHBhcmFtcyk7XG5cbiAgICBjb25zdCByZXNwb25zZSA9IHRoaXMubWVzc2FnZUhhbmRsZXIuc2VuZFJlcXVlc3QocmVxdWVzdCk7XG4gICAgY29uc3QgcmVzdWx0ID0gdGhpcy5wYXJzZVJlc3BvbnNlKHJlc3BvbnNlKTtcblxuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICBwcml2YXRlIHBhcnNlUmVzcG9uc2UocmVzcG9uc2U6IHN0cmluZyk6IGFueSB7XG4gICAgY29uc3QgcmVzcG9uc2VPYmplY3QgPSBKU09OLnBhcnNlKHJlc3BvbnNlKTtcblxuICAgIGlmIChyZXNwb25zZU9iamVjdC5lcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcihyZXNwb25zZU9iamVjdC5lcnJvci5tZXNzYWdlLCByZXNwb25zZU9iamVjdCk7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG5cbiAgICByZXR1cm4gcmVzcG9uc2VPYmplY3QucmVzdWx0O1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVSZXF1ZXN0KG1ldGhvZDogc3RyaW5nLCBwYXJhbXM6IGFueSk6IHN0cmluZyB7XG4gICAgY29uc3QgcmVxdWVzdCA9IHsganNvbnJwYzogJzIuMCcsIG1ldGhvZCwgcGFyYW1zIH07XG4gICAgY29uc3QganNvblJlcXVlc3RTdHJpbmc6IHN0cmluZyA9IEpTT04uc3RyaW5naWZ5KHJlcXVlc3QpO1xuXG4gICAgcmV0dXJuIGpzb25SZXF1ZXN0U3RyaW5nO1xuICB9XG5cblxuXG59XG4iXX0=