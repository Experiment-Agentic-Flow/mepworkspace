/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Injectable } from '@angular/core';
import * as i0 from "@angular/core";
export class WindowManagerService {
    constructor() { }
    /**
     * @internal
     * Registers the MessageHandler to the window.
     */
    registerMessageHandler(messageHandler) {
        window.messageHandler = messageHandler;
    }
    /**
     * @internal
     * Gets the dotnetmessagehandler (communication from JS->DotNet) from window.external
     */
    getDotNetMessageHandler() {
        const externalWindow = window.external;
        if (!externalWindow || (!externalWindow.SendDotNetRequest && !externalWindow.sendDotNetRequest)) {
            console.log('External DotNetRequest message handler can\'t be found on window.');
            return null;
        }
        if (externalWindow.SendDotNetRequest) {
            // Essential Objects
            return { sendRequest: externalWindow.SendDotNetRequest };
        }
        // CEFSharp
        return { sendRequest: externalWindow.sendDotNetRequest };
    }
    /**
     * @internal
     * Gets the getJSMessageHandler (communication from JS->DotNet) from window.external
     */
    getJsMessageHandler() {
        const externalWindow = window.external;
        if (!externalWindow || (!externalWindow.SendJsRequest && !externalWindow.sendJsRequest)) {
            console.log('External DotNetRequest message handler can\'t be found on window.');
            return null;
        }
        if (externalWindow.SendJsRequest) {
            // Essential Objects
            return { sendRequest: externalWindow.SendJsRequest };
        }
        // CEFSharp
        return { sendRequest: externalWindow.sendJsRequest };
    }
}
WindowManagerService.ɵprov = i0.ɵɵdefineInjectable({ factory: function WindowManagerService_Factory() { return new WindowManagerService(); }, token: WindowManagerService, providedIn: "root" });
WindowManagerService.decorators = [
    { type: Injectable, args: [{
                providedIn: 'root'
            },] }
];
WindowManagerService.ctorParameters = () => [];
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoid2luZG93LW1hbmFnZXIuc2VydmljZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL2xpYnMvd2ViLWJyb3dzZXItYnJpZGdlL3NyYy9saWIvY29tbW9uL3dpbmRvdy1tYW5hZ2VyLnNlcnZpY2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUE7O0dBRUc7QUFFSCxPQUFPLEVBQUUsVUFBVSxFQUFFLE1BQU0sZUFBZSxDQUFDOztBQU0zQyxNQUFNLE9BQU8sb0JBQW9CO0lBRS9CLGdCQUFnQixDQUFDO0lBRWpCOzs7T0FHRztJQUNJLHNCQUFzQixDQUFDLGNBQThCO1FBQ3pELE1BQWMsQ0FBQyxjQUFjLEdBQUcsY0FBYyxDQUFDO0lBQ2xELENBQUM7SUFFRDs7O09BR0c7SUFDSSx1QkFBdUI7UUFDNUIsTUFBTSxjQUFjLEdBQUksTUFBYyxDQUFDLFFBQVEsQ0FBQztRQUNoRCxJQUFJLENBQUMsY0FBYyxJQUFJLENBQUMsQ0FBQyxjQUFjLENBQUMsaUJBQWlCLElBQUksQ0FBQyxjQUFjLENBQUMsaUJBQWlCLENBQUMsRUFBRTtZQUMvRixPQUFPLENBQUMsR0FBRyxDQUFDLG1FQUFtRSxDQUFDLENBQUM7WUFDakYsT0FBTyxJQUFJLENBQUM7U0FDYjtRQUVELElBQUksY0FBYyxDQUFDLGlCQUFpQixFQUFFO1lBQ3BDLG9CQUFvQjtZQUNwQixPQUFPLEVBQUUsV0FBVyxFQUFFLGNBQWMsQ0FBQyxpQkFBaUIsRUFBRSxDQUFDO1NBQzFEO1FBRUQsV0FBVztRQUNYLE9BQU8sRUFBRSxXQUFXLEVBQUUsY0FBYyxDQUFDLGlCQUFpQixFQUFFLENBQUM7SUFDM0QsQ0FBQztJQUVEOzs7T0FHRztJQUNJLG1CQUFtQjtRQUN4QixNQUFNLGNBQWMsR0FBSSxNQUFjLENBQUMsUUFBUSxDQUFDO1FBQ2hELElBQUksQ0FBQyxjQUFjLElBQUksQ0FBQyxDQUFDLGNBQWMsQ0FBQyxhQUFhLElBQUksQ0FBQyxjQUFjLENBQUMsYUFBYSxDQUFDLEVBQUU7WUFDdkYsT0FBTyxDQUFDLEdBQUcsQ0FBQyxtRUFBbUUsQ0FBQyxDQUFDO1lBQ2pGLE9BQU8sSUFBSSxDQUFDO1NBQ2I7UUFFRCxJQUFJLGNBQWMsQ0FBQyxhQUFhLEVBQUU7WUFDaEMsb0JBQW9CO1lBQ3BCLE9BQU8sRUFBRSxXQUFXLEVBQUUsY0FBYyxDQUFDLGFBQWEsRUFBRSxDQUFDO1NBQ3REO1FBRUQsV0FBVztRQUNYLE9BQU8sRUFBRSxXQUFXLEVBQUUsY0FBYyxDQUFDLGFBQWEsRUFBRSxDQUFDO0lBQ3ZELENBQUM7Ozs7WUFyREYsVUFBVSxTQUFDO2dCQUNWLFVBQVUsRUFBRSxNQUFNO2FBQ25CIiwic291cmNlc0NvbnRlbnQiOlsiLyohXG4gKiBDb3B5cmlnaHQgKGMpIFRyaW1ibGUgSW5jLiBBbGwgcmlnaHRzIHJlc2VydmVkXG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0Bhbmd1bGFyL2NvcmUnO1xuaW1wb3J0IHsgTWVzc2FnZUhhbmRsZXIgfSBmcm9tICcuL21lc3NhZ2UtaGFuZGxlcic7XG5cbkBJbmplY3RhYmxlKHtcbiAgcHJvdmlkZWRJbjogJ3Jvb3QnXG59KVxuZXhwb3J0IGNsYXNzIFdpbmRvd01hbmFnZXJTZXJ2aWNlIHtcblxuICBjb25zdHJ1Y3RvcigpIHsgfVxuXG4gIC8qKlxuICAgKiBAaW50ZXJuYWxcbiAgICogUmVnaXN0ZXJzIHRoZSBNZXNzYWdlSGFuZGxlciB0byB0aGUgd2luZG93LlxuICAgKi9cbiAgcHVibGljIHJlZ2lzdGVyTWVzc2FnZUhhbmRsZXIobWVzc2FnZUhhbmRsZXI6IE1lc3NhZ2VIYW5kbGVyKSB7XG4gICAgKHdpbmRvdyBhcyBhbnkpLm1lc3NhZ2VIYW5kbGVyID0gbWVzc2FnZUhhbmRsZXI7XG4gIH1cblxuICAvKipcbiAgICogQGludGVybmFsXG4gICAqIEdldHMgdGhlIGRvdG5ldG1lc3NhZ2VoYW5kbGVyIChjb21tdW5pY2F0aW9uIGZyb20gSlMtPkRvdE5ldCkgZnJvbSB3aW5kb3cuZXh0ZXJuYWxcbiAgICovXG4gIHB1YmxpYyBnZXREb3ROZXRNZXNzYWdlSGFuZGxlcigpOiBNZXNzYWdlSGFuZGxlciB7XG4gICAgY29uc3QgZXh0ZXJuYWxXaW5kb3cgPSAod2luZG93IGFzIGFueSkuZXh0ZXJuYWw7XG4gICAgaWYgKCFleHRlcm5hbFdpbmRvdyB8fCAoIWV4dGVybmFsV2luZG93LlNlbmREb3ROZXRSZXF1ZXN0ICYmICFleHRlcm5hbFdpbmRvdy5zZW5kRG90TmV0UmVxdWVzdCkpIHtcbiAgICAgIGNvbnNvbGUubG9nKCdFeHRlcm5hbCBEb3ROZXRSZXF1ZXN0IG1lc3NhZ2UgaGFuZGxlciBjYW5cXCd0IGJlIGZvdW5kIG9uIHdpbmRvdy4nKTtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cblxuICAgIGlmIChleHRlcm5hbFdpbmRvdy5TZW5kRG90TmV0UmVxdWVzdCkge1xuICAgICAgLy8gRXNzZW50aWFsIE9iamVjdHNcbiAgICAgIHJldHVybiB7IHNlbmRSZXF1ZXN0OiBleHRlcm5hbFdpbmRvdy5TZW5kRG90TmV0UmVxdWVzdCB9O1xuICAgIH1cblxuICAgIC8vIENFRlNoYXJwXG4gICAgcmV0dXJuIHsgc2VuZFJlcXVlc3Q6IGV4dGVybmFsV2luZG93LnNlbmREb3ROZXRSZXF1ZXN0IH07XG4gIH1cblxuICAvKipcbiAgICogQGludGVybmFsXG4gICAqIEdldHMgdGhlIGdldEpTTWVzc2FnZUhhbmRsZXIgKGNvbW11bmljYXRpb24gZnJvbSBKUy0+RG90TmV0KSBmcm9tIHdpbmRvdy5leHRlcm5hbFxuICAgKi9cbiAgcHVibGljIGdldEpzTWVzc2FnZUhhbmRsZXIoKTogTWVzc2FnZUhhbmRsZXIge1xuICAgIGNvbnN0IGV4dGVybmFsV2luZG93ID0gKHdpbmRvdyBhcyBhbnkpLmV4dGVybmFsO1xuICAgIGlmICghZXh0ZXJuYWxXaW5kb3cgfHwgKCFleHRlcm5hbFdpbmRvdy5TZW5kSnNSZXF1ZXN0ICYmICFleHRlcm5hbFdpbmRvdy5zZW5kSnNSZXF1ZXN0KSkge1xuICAgICAgY29uc29sZS5sb2coJ0V4dGVybmFsIERvdE5ldFJlcXVlc3QgbWVzc2FnZSBoYW5kbGVyIGNhblxcJ3QgYmUgZm91bmQgb24gd2luZG93LicpO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuXG4gICAgaWYgKGV4dGVybmFsV2luZG93LlNlbmRKc1JlcXVlc3QpIHtcbiAgICAgIC8vIEVzc2VudGlhbCBPYmplY3RzXG4gICAgICByZXR1cm4geyBzZW5kUmVxdWVzdDogZXh0ZXJuYWxXaW5kb3cuU2VuZEpzUmVxdWVzdCB9O1xuICAgIH1cblxuICAgIC8vIENFRlNoYXJwXG4gICAgcmV0dXJuIHsgc2VuZFJlcXVlc3Q6IGV4dGVybmFsV2luZG93LnNlbmRKc1JlcXVlc3QgfTtcbiAgfVxufVxuIl19