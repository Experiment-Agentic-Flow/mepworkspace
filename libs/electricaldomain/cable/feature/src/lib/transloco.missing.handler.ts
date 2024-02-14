import { HashMap, TranslocoMissingHandler, TranslocoMissingHandlerData } from "@ngneat/transloco";


export class ElectricalDomainTransLocoMissingHandler implements TranslocoMissingHandler {
    handle(key: string, data: TranslocoMissingHandlerData, params?: HashMap | undefined) {
        console.log("Key", key);
        console.log("data", data);
        console.log("params", params);
    }

}