import { Injectable } from "@angular/core";
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import { SummaryDataAccessConfig } from "../..";

export interface aspNetOptions extends AspNetData.Options { }

@Injectable({
    providedIn: 'root'
})
export class AspNetOptionsService {

    constructor(private summaryConfig: SummaryDataAccessConfig) { }

    getOptions(accessToken: string): aspNetOptions {
        let options: aspNetOptions = {
            key: 'id',
            onBeforeSend: (method: any, options: any) => this.onBeforeSend(method, options, accessToken),
            loadUrl: `${this.summaryConfig.summaryV3_URI}/records`,
        };
        return options;
    }

    onBeforeSend(method: any, options: any, accessToken: string): any {
        options.headers = {
            Authorization: accessToken
        };
        return options;
    }
}
