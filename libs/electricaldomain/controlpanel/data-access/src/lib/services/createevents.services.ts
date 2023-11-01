import { Inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ControlPanelDataAccessConfig } from "../config/controlpanel.config";
import { Project } from "../models/project.models";
@Injectable({
    providedIn: 'root'
})
export class CreateEventService{

constructor(private httpClient: HttpClient, @Inject(ControlPanelDataAccessConfig) private env: ControlPanelDataAccessConfig) {}

deleteComponent(projectId: string, componentId: string) : Observable<any>{
    let url = `${this.env.createEvent_URI}/DeleteComponent`;
    return this.httpClient.post(url, {
        ProjectId: projectId,
        ComponentId: componentId
    }, { responseType: 'text'});
}

addComponent(projectId: string, componentType: string) : Observable<any>{
    let componentEnd = "";
    let body = {};
    switch(componentType){
        case "Supply":{
            componentEnd = "AddSupplyToProject";
            body = {
                "ProjectId": projectId,
                "Name": "New Supply",
                "Phase": 4,
            };
            break;
        }
        case "Cable":{
            componentEnd = "AddCableToProject";
            body = {
                "ProjectId": projectId,
                "Name": "New Cable",
                "Phase": 4,
                "CableType": {
                    "Id": 406786912
                }
            };
            break;
        }
        default:{
            throw new Error(`Unrecognised component type ${componentType}`);
        }

    }
    let url = `${this.env.createEvent_URI}/${componentEnd}`;
    return this.httpClient.post(url, body, { responseType: 'text'});
}

}