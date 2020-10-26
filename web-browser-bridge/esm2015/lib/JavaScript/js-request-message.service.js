/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Injectable } from '@angular/core';
import { WindowManagerService } from '../common/window-manager.service';
import { RequestMessageService } from '../common/request-message.service';
import * as i0 from "@angular/core";
import * as i1 from "../common/window-manager.service";
export class JSRequestMessageService extends RequestMessageService {
    constructor(windowManager) {
        super();
        this.messageHandler = windowManager.getJsMessageHandler();
    }
}
JSRequestMessageService.ɵprov = i0.ɵɵdefineInjectable({ factory: function JSRequestMessageService_Factory() { return new JSRequestMessageService(i0.ɵɵinject(i1.WindowManagerService)); }, token: JSRequestMessageService, providedIn: "root" });
JSRequestMessageService.decorators = [
    { type: Injectable, args: [{
                providedIn: 'root'
            },] }
];
JSRequestMessageService.ctorParameters = () => [
    { type: WindowManagerService }
];
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoianMtcmVxdWVzdC1tZXNzYWdlLnNlcnZpY2UuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi8uLi9saWJzL3dlYi1icm93c2VyLWJyaWRnZS9zcmMvbGliL0phdmFTY3JpcHQvanMtcmVxdWVzdC1tZXNzYWdlLnNlcnZpY2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUE7O0dBRUc7QUFFSCxPQUFPLEVBQUUsVUFBVSxFQUFFLE1BQU0sZUFBZSxDQUFDO0FBQzNDLE9BQU8sRUFBRSxvQkFBb0IsRUFBRSxNQUFNLGtDQUFrQyxDQUFDO0FBRXhFLE9BQU8sRUFBRSxxQkFBcUIsRUFBRSxNQUFNLG1DQUFtQyxDQUFDOzs7QUFLMUUsTUFBTSxPQUFPLHVCQUF3QixTQUFRLHFCQUFxQjtJQUdoRSxZQUFZLGFBQW1DO1FBQzdDLEtBQUssRUFBRSxDQUFDO1FBQ1IsSUFBSSxDQUFDLGNBQWMsR0FBRyxhQUFhLENBQUMsbUJBQW1CLEVBQUUsQ0FBQztJQUM1RCxDQUFDOzs7O1lBVEYsVUFBVSxTQUFDO2dCQUNWLFVBQVUsRUFBRSxNQUFNO2FBQ25COzs7WUFOUSxvQkFBb0IiLCJzb3VyY2VzQ29udGVudCI6WyIvKiFcbiAqIENvcHlyaWdodCAoYykgVHJpbWJsZSBJbmMuIEFsbCByaWdodHMgcmVzZXJ2ZWRcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQGFuZ3VsYXIvY29yZSc7XG5pbXBvcnQgeyBXaW5kb3dNYW5hZ2VyU2VydmljZSB9IGZyb20gJy4uL2NvbW1vbi93aW5kb3ctbWFuYWdlci5zZXJ2aWNlJztcbmltcG9ydCB7IE1lc3NhZ2VIYW5kbGVyIH0gZnJvbSAnLi4vY29tbW9uL21lc3NhZ2UtaGFuZGxlcic7XG5pbXBvcnQgeyBSZXF1ZXN0TWVzc2FnZVNlcnZpY2UgfSBmcm9tICcuLi9jb21tb24vcmVxdWVzdC1tZXNzYWdlLnNlcnZpY2UnO1xuXG5ASW5qZWN0YWJsZSh7XG4gIHByb3ZpZGVkSW46ICdyb290J1xufSlcbmV4cG9ydCBjbGFzcyBKU1JlcXVlc3RNZXNzYWdlU2VydmljZSBleHRlbmRzIFJlcXVlc3RNZXNzYWdlU2VydmljZSB7XG4gIHByb3RlY3RlZCBtZXNzYWdlSGFuZGxlcjogTWVzc2FnZUhhbmRsZXI7XG5cbiAgY29uc3RydWN0b3Iod2luZG93TWFuYWdlcjogV2luZG93TWFuYWdlclNlcnZpY2UpIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMubWVzc2FnZUhhbmRsZXIgPSB3aW5kb3dNYW5hZ2VyLmdldEpzTWVzc2FnZUhhbmRsZXIoKTtcbiAgfVxufVxuIl19