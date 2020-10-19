/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Injectable } from '@angular/core';
import { JSRequestMessageService } from './js-request-message.service';
import { JsMessageService } from './js-message.service';
import { WindowManagerService } from '../common/window-manager.service';
import * as i0 from "@angular/core";
import * as i1 from "./js-request-message.service";
import * as i2 from "./js-message.service";
import * as i3 from "../common/window-manager.service";
export class ReceiveMessageHandler {
    constructor(jsRequestMessageService, jsMessageService, windowManager) {
        this.jsRequestMessageService = jsRequestMessageService;
        this.jsMessageService = jsMessageService;
        this.windowManager = windowManager;
    }
    /**
     * Registers provided controller to the Browser object, so it can be acced by .NET
     * @param controller the controller to register
     */
    registerController(controller) {
        // Register message handler
        this.windowManager.registerMessageHandler(this);
        // Register the controller
        this.jsMessageService.registerController(controller);
    }
    /**
     * @internal
     * sendRequest method to be invoked from external. Handles the request and send the result back to .NET
     * @param message the message to handle
     */
    sendRequest(message) {
        // Take the request
        const request = JSON.parse(message);
        try {
            // handle request
            const result = this.jsMessageService.handleRequest(request);
            // Send result back to dot net
            this.jsRequestMessageService.sendRequest('OnResultReceived', [request.id, result]);
        }
        catch (error) {
            // When an error occurs we need to send the error message back
            this.jsRequestMessageService.sendRequest('OnErrorReceived', [request.id, error.message]);
        }
        return null;
    }
}
ReceiveMessageHandler.ɵprov = i0.ɵɵdefineInjectable({ factory: function ReceiveMessageHandler_Factory() { return new ReceiveMessageHandler(i0.ɵɵinject(i1.JSRequestMessageService), i0.ɵɵinject(i2.JsMessageService), i0.ɵɵinject(i3.WindowManagerService)); }, token: ReceiveMessageHandler, providedIn: "root" });
ReceiveMessageHandler.decorators = [
    { type: Injectable, args: [{
                providedIn: 'root'
            },] }
];
ReceiveMessageHandler.ctorParameters = () => [
    { type: JSRequestMessageService },
    { type: JsMessageService },
    { type: WindowManagerService }
];
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicmVjZWl2ZS1tZXNzYWdlLWhhbmRsZXIuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi8uLi9saWJzL3dlYi1icm93c2VyLWJyaWRnZS9zcmMvbGliL0phdmFTY3JpcHQvcmVjZWl2ZS1tZXNzYWdlLWhhbmRsZXIudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUE7O0dBRUc7QUFFSCxPQUFPLEVBQUUsVUFBVSxFQUFFLE1BQU0sZUFBZSxDQUFDO0FBRzNDLE9BQU8sRUFBRSx1QkFBdUIsRUFBRSxNQUFNLDhCQUE4QixDQUFDO0FBQ3ZFLE9BQU8sRUFBRSxnQkFBZ0IsRUFBRSxNQUFNLHNCQUFzQixDQUFDO0FBQ3hELE9BQU8sRUFBRSxvQkFBb0IsRUFBRSxNQUFNLGtDQUFrQyxDQUFDOzs7OztBQUt4RSxNQUFNLE9BQU8scUJBQXFCO0lBRWhDLFlBQW9CLHVCQUFnRCxFQUFVLGdCQUFrQyxFQUFVLGFBQW1DO1FBQXpJLDRCQUF1QixHQUF2Qix1QkFBdUIsQ0FBeUI7UUFBVSxxQkFBZ0IsR0FBaEIsZ0JBQWdCLENBQWtCO1FBQVUsa0JBQWEsR0FBYixhQUFhLENBQXNCO0lBQUksQ0FBQztJQUVsSzs7O09BR0c7SUFDSSxrQkFBa0IsQ0FBQyxVQUFlO1FBQ3ZDLDJCQUEyQjtRQUMzQixJQUFJLENBQUMsYUFBYSxDQUFDLHNCQUFzQixDQUFDLElBQUksQ0FBQyxDQUFDO1FBQ2hELDBCQUEwQjtRQUMxQixJQUFJLENBQUMsZ0JBQWdCLENBQUMsa0JBQWtCLENBQUMsVUFBVSxDQUFDLENBQUM7SUFDdkQsQ0FBQztJQUVEOzs7O09BSUc7SUFDSSxXQUFXLENBQUMsT0FBZTtRQUNoQyxtQkFBbUI7UUFDbkIsTUFBTSxPQUFPLEdBQWdCLElBQUksQ0FBQyxLQUFLLENBQUMsT0FBTyxDQUFDLENBQUM7UUFDakQsSUFBSTtZQUNGLGlCQUFpQjtZQUNqQixNQUFNLE1BQU0sR0FBRyxJQUFJLENBQUMsZ0JBQWdCLENBQUMsYUFBYSxDQUFDLE9BQU8sQ0FBQyxDQUFDO1lBQzVELDhCQUE4QjtZQUM5QixJQUFJLENBQUMsdUJBQXVCLENBQUMsV0FBVyxDQUFDLGtCQUFrQixFQUFFLENBQUMsT0FBTyxDQUFDLEVBQUUsRUFBRSxNQUFNLENBQUMsQ0FBQyxDQUFDO1NBQ3BGO1FBQUMsT0FBTyxLQUFLLEVBQUU7WUFDZCw4REFBOEQ7WUFDOUQsSUFBSSxDQUFDLHVCQUF1QixDQUFDLFdBQVcsQ0FBQyxpQkFBaUIsRUFBRSxDQUFDLE9BQU8sQ0FBQyxFQUFFLEVBQUUsS0FBSyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUM7U0FDMUY7UUFFRCxPQUFPLElBQUksQ0FBQztJQUNkLENBQUM7Ozs7WUFyQ0YsVUFBVSxTQUFDO2dCQUNWLFVBQVUsRUFBRSxNQUFNO2FBQ25COzs7WUFOUSx1QkFBdUI7WUFDdkIsZ0JBQWdCO1lBQ2hCLG9CQUFvQiIsInNvdXJjZXNDb250ZW50IjpbIi8qIVxuICogQ29weXJpZ2h0IChjKSBUcmltYmxlIEluYy4gQWxsIHJpZ2h0cyByZXNlcnZlZFxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAYW5ndWxhci9jb3JlJztcbmltcG9ydCB7IE1lc3NhZ2VIYW5kbGVyIH0gZnJvbSAnLi4vY29tbW9uL21lc3NhZ2UtaGFuZGxlcic7XG5pbXBvcnQgeyBKc29uUmVxdWVzdCB9IGZyb20gJy4vanNvbi1yZXF1ZXN0JztcbmltcG9ydCB7IEpTUmVxdWVzdE1lc3NhZ2VTZXJ2aWNlIH0gZnJvbSAnLi9qcy1yZXF1ZXN0LW1lc3NhZ2Uuc2VydmljZSc7XG5pbXBvcnQgeyBKc01lc3NhZ2VTZXJ2aWNlIH0gZnJvbSAnLi9qcy1tZXNzYWdlLnNlcnZpY2UnO1xuaW1wb3J0IHsgV2luZG93TWFuYWdlclNlcnZpY2UgfSBmcm9tICcuLi9jb21tb24vd2luZG93LW1hbmFnZXIuc2VydmljZSc7XG5cbkBJbmplY3RhYmxlKHtcbiAgcHJvdmlkZWRJbjogJ3Jvb3QnXG59KVxuZXhwb3J0IGNsYXNzIFJlY2VpdmVNZXNzYWdlSGFuZGxlciBpbXBsZW1lbnRzIE1lc3NhZ2VIYW5kbGVyIHtcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIGpzUmVxdWVzdE1lc3NhZ2VTZXJ2aWNlOiBKU1JlcXVlc3RNZXNzYWdlU2VydmljZSwgcHJpdmF0ZSBqc01lc3NhZ2VTZXJ2aWNlOiBKc01lc3NhZ2VTZXJ2aWNlLCBwcml2YXRlIHdpbmRvd01hbmFnZXI6IFdpbmRvd01hbmFnZXJTZXJ2aWNlKSB7IH1cblxuICAvKipcbiAgICogUmVnaXN0ZXJzIHByb3ZpZGVkIGNvbnRyb2xsZXIgdG8gdGhlIEJyb3dzZXIgb2JqZWN0LCBzbyBpdCBjYW4gYmUgYWNjZWQgYnkgLk5FVFxuICAgKiBAcGFyYW0gY29udHJvbGxlciB0aGUgY29udHJvbGxlciB0byByZWdpc3RlclxuICAgKi9cbiAgcHVibGljIHJlZ2lzdGVyQ29udHJvbGxlcihjb250cm9sbGVyOiBhbnkpOiB2b2lkIHtcbiAgICAvLyBSZWdpc3RlciBtZXNzYWdlIGhhbmRsZXJcbiAgICB0aGlzLndpbmRvd01hbmFnZXIucmVnaXN0ZXJNZXNzYWdlSGFuZGxlcih0aGlzKTtcbiAgICAvLyBSZWdpc3RlciB0aGUgY29udHJvbGxlclxuICAgIHRoaXMuanNNZXNzYWdlU2VydmljZS5yZWdpc3RlckNvbnRyb2xsZXIoY29udHJvbGxlcik7XG4gIH1cblxuICAvKipcbiAgICogQGludGVybmFsXG4gICAqIHNlbmRSZXF1ZXN0IG1ldGhvZCB0byBiZSBpbnZva2VkIGZyb20gZXh0ZXJuYWwuIEhhbmRsZXMgdGhlIHJlcXVlc3QgYW5kIHNlbmQgdGhlIHJlc3VsdCBiYWNrIHRvIC5ORVRcbiAgICogQHBhcmFtIG1lc3NhZ2UgdGhlIG1lc3NhZ2UgdG8gaGFuZGxlXG4gICAqL1xuICBwdWJsaWMgc2VuZFJlcXVlc3QobWVzc2FnZTogc3RyaW5nKTogc3RyaW5nIHtcbiAgICAvLyBUYWtlIHRoZSByZXF1ZXN0XG4gICAgY29uc3QgcmVxdWVzdDogSnNvblJlcXVlc3QgPSBKU09OLnBhcnNlKG1lc3NhZ2UpO1xuICAgIHRyeSB7XG4gICAgICAvLyBoYW5kbGUgcmVxdWVzdFxuICAgICAgY29uc3QgcmVzdWx0ID0gdGhpcy5qc01lc3NhZ2VTZXJ2aWNlLmhhbmRsZVJlcXVlc3QocmVxdWVzdCk7XG4gICAgICAvLyBTZW5kIHJlc3VsdCBiYWNrIHRvIGRvdCBuZXRcbiAgICAgIHRoaXMuanNSZXF1ZXN0TWVzc2FnZVNlcnZpY2Uuc2VuZFJlcXVlc3QoJ09uUmVzdWx0UmVjZWl2ZWQnLCBbcmVxdWVzdC5pZCwgcmVzdWx0XSk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIC8vIFdoZW4gYW4gZXJyb3Igb2NjdXJzIHdlIG5lZWQgdG8gc2VuZCB0aGUgZXJyb3IgbWVzc2FnZSBiYWNrXG4gICAgICB0aGlzLmpzUmVxdWVzdE1lc3NhZ2VTZXJ2aWNlLnNlbmRSZXF1ZXN0KCdPbkVycm9yUmVjZWl2ZWQnLCBbcmVxdWVzdC5pZCwgZXJyb3IubWVzc2FnZV0pO1xuICAgIH1cblxuICAgIHJldHVybiBudWxsO1xuICB9XG59XG4iXX0=