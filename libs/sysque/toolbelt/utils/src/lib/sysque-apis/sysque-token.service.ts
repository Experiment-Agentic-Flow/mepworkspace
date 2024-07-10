import { Injectable, inject } from "@angular/core";
import { DotNetRequestMessageService } from "@mep/web-browser-bridge";

@Injectable({providedIn: 'root'})
export class SysqueTokenService{
    constructor(private messageHandler: DotNetRequestMessageService = inject(DotNetRequestMessageService)){}

    getAccessToken(){
        return this.messageHandler.sendRequest('GetValideAccessToken');
    }

    getApiKey(){
        return this.messageHandler.sendRequest('GetSysqueUserKey');
    }

    getUserKey(){
        return this.messageHandler.sendRequest('GetBuildingDataApiKey');
    }
}