/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { DotNetRequestMessageService } from "@mep/web-browser-bridge";
import { of } from "rxjs";

@Injectable({
    providedIn: 'root',
})
export class CallsService {

constructor(private messageHandler: DotNetRequestMessageService) {}
    
OnCloseWindow(nameOfWindowMethod: string) {
    const result = this.messageHandler.sendRequest(nameOfWindowMethod);
    return of(result as boolean);
}

OnWindowResize(nameOfWindowMethod: string, height: number, width?: number) {
    let result;
    if(width === undefined){
        result = this.messageHandler.sendRequest(nameOfWindowMethod, [height]);
    }
    result = this.messageHandler.sendRequest(nameOfWindowMethod, [width, height]);
    return of(result as boolean);   
}

onShowWindow(){
    this.messageHandler.sendRequest('ShowWindow');
    return of(true);
}
}