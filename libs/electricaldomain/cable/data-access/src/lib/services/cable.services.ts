import { Inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { HttpClient } from '@angular/common/http';
import { CableDataAccessConfig } from "../config/cable.config";
import { CableEntity, EuroClass, CableEuroClassificationOptions } from "../+state/cable.models";

const CABLE_ENDPOINT = 'cable';
@Injectable({
    providedIn: 'root'
})
export class CableService{

constructor(private httpClient: HttpClient, @Inject(CableDataAccessConfig) private env: CableDataAccessConfig) {}


getCableOptions(projectId: string, cableId: string) : Observable<CableEntity>{
    console.log('%cGetCableOptions URL:', 'background: black; color: Orange');
    var url = `${this.env.cableLogic_URI}/${CABLE_ENDPOINT}/${projectId}/${cableId}`;
    console.log(url);
    return this.httpClient.get<CableEntity>(url);
}

getCableEuroClassificationOptions(euroClass: EuroClass): Observable<CableEuroClassificationOptions>{
    console.log('%cGetCableEuroClassificationOptions URL:', 'background: black; color: Orange');
    var url = `${this.env.cableLogic_URI}/${CABLE_ENDPOINT}/cableEuroClassificationOptions/${euroClass}`;
    console.log(url);
    return this.httpClient.get<CableEuroClassificationOptions>(url);
}

}