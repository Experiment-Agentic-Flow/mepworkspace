/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Injectable } from '@angular/core';
import { WindowManagerService } from '../common/window-manager.service';
import { RequestMessageService } from '../common/request-message.service';
import * as i0 from "@angular/core";
import * as i1 from "../common/window-manager.service";
export class DotNetRequestMessageService extends RequestMessageService {
    constructor(windowManager) {
        super();
        this.messageHandler = windowManager.getDotNetMessageHandler();
    }
    messageHandlerAvailable() {
        return this.messageHandler != null;
    }
}
DotNetRequestMessageService.ɵprov = i0.ɵɵdefineInjectable({ factory: function DotNetRequestMessageService_Factory() { return new DotNetRequestMessageService(i0.ɵɵinject(i1.WindowManagerService)); }, token: DotNetRequestMessageService, providedIn: "root" });
DotNetRequestMessageService.decorators = [
    { type: Injectable, args: [{
                providedIn: 'root'
            },] }
];
DotNetRequestMessageService.ctorParameters = () => [
    { type: WindowManagerService }
];
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZG90LW5ldC1yZXF1ZXN0LW1lc3NhZ2Uuc2VydmljZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL2xpYnMvd2ViLWJyb3dzZXItYnJpZGdlL3NyYy9saWIvQ1NoYXJwL2RvdC1uZXQtcmVxdWVzdC1tZXNzYWdlLnNlcnZpY2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUE7O0dBRUc7QUFFSCxPQUFPLEVBQUUsVUFBVSxFQUFFLE1BQU0sZUFBZSxDQUFDO0FBQzNDLE9BQU8sRUFBRSxvQkFBb0IsRUFBRSxNQUFNLGtDQUFrQyxDQUFDO0FBRXhFLE9BQU8sRUFBRSxxQkFBcUIsRUFBRSxNQUFNLG1DQUFtQyxDQUFDOzs7QUFLMUUsTUFBTSxPQUFPLDJCQUE0QixTQUFRLHFCQUFxQjtJQUdwRSxZQUFZLGFBQW1DO1FBQzdDLEtBQUssRUFBRSxDQUFDO1FBQ1IsSUFBSSxDQUFDLGNBQWMsR0FBRyxhQUFhLENBQUMsdUJBQXVCLEVBQUUsQ0FBQztJQUNoRSxDQUFDO0lBRU0sdUJBQXVCO1FBQzVCLE9BQU8sSUFBSSxDQUFDLGNBQWMsSUFBSSxJQUFJLENBQUM7SUFDckMsQ0FBQzs7OztZQWJGLFVBQVUsU0FBQztnQkFDVixVQUFVLEVBQUUsTUFBTTthQUNuQjs7O1lBTlEsb0JBQW9CIiwic291cmNlc0NvbnRlbnQiOlsiLyohXG4gKiBDb3B5cmlnaHQgKGMpIFRyaW1ibGUgSW5jLiBBbGwgcmlnaHRzIHJlc2VydmVkXG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0Bhbmd1bGFyL2NvcmUnO1xuaW1wb3J0IHsgV2luZG93TWFuYWdlclNlcnZpY2UgfSBmcm9tICcuLi9jb21tb24vd2luZG93LW1hbmFnZXIuc2VydmljZSc7XG5pbXBvcnQgeyBNZXNzYWdlSGFuZGxlciB9IGZyb20gJy4uL2NvbW1vbi9tZXNzYWdlLWhhbmRsZXInO1xuaW1wb3J0IHsgUmVxdWVzdE1lc3NhZ2VTZXJ2aWNlIH0gZnJvbSAnLi4vY29tbW9uL3JlcXVlc3QtbWVzc2FnZS5zZXJ2aWNlJztcblxuQEluamVjdGFibGUoe1xuICBwcm92aWRlZEluOiAncm9vdCdcbn0pXG5leHBvcnQgY2xhc3MgRG90TmV0UmVxdWVzdE1lc3NhZ2VTZXJ2aWNlIGV4dGVuZHMgUmVxdWVzdE1lc3NhZ2VTZXJ2aWNlIHtcbiAgcHJvdGVjdGVkIG1lc3NhZ2VIYW5kbGVyOiBNZXNzYWdlSGFuZGxlcjtcblxuICBjb25zdHJ1Y3Rvcih3aW5kb3dNYW5hZ2VyOiBXaW5kb3dNYW5hZ2VyU2VydmljZSkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5tZXNzYWdlSGFuZGxlciA9IHdpbmRvd01hbmFnZXIuZ2V0RG90TmV0TWVzc2FnZUhhbmRsZXIoKTtcbiAgfVxuXG4gIHB1YmxpYyBtZXNzYWdlSGFuZGxlckF2YWlsYWJsZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZXNzYWdlSGFuZGxlciAhPSBudWxsO1xuICB9XG59XG4iXX0=