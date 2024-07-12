import { Inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { HttpClient } from '@angular/common/http';
import { ControlPanelDataAccessConfig } from "../config/controlpanel.config";
import { CreateProjectResponse } from "../models/project.models";
import { Regulation } from "libs/electricaldomain/common/data-access/src/lib/common.models";
@Injectable({
    providedIn: 'root'
})
export class CreateEventService {

    constructor(private httpClient: HttpClient, @Inject(ControlPanelDataAccessConfig) private env: ControlPanelDataAccessConfig) { }

    deleteComponent(projectId: string, componentId: string): Observable<any> {
        let url = `${this.env.createEvent_URI}/DeleteComponent`;
        return this.httpClient.post(url, {
            ProjectId: projectId,
            ComponentId: componentId
        }, { responseType: 'text' });
    }

    addComponent(projectId: string, componentType: string): Observable<any> {
        let componentEnd = "";
        let body = {};
        switch (componentType) {
            case "Supply": {
                componentEnd = "AddSupplyToProject";
                body = {
                    "ProjectId": projectId,
                    "Name": "New Supply",
                    "ConnectionType": 1,
                };
                break;
            }
            case "Cable": {
                componentEnd = "AddCableToProject";
                body = {
                    "ProjectId": projectId,
                    "Name": "New Cable",
                    "CableType": {
                        "Id": 406786912
                    },
                    "ConnectionType": 1,
                };
                break;
            }
            case "Load": {
                componentEnd = "AddLoadToProject";
                body = {
                    "ProjectId": projectId,
                    "Name": "New Load",
                    "discriminator": "Load",
                    "description": "Load - 1_Desc_New",
                    "hasNeutral": false,
                    "loadType": null,
                    "disconnection": null,
                    "diversity": null,
                    "voltageDrop": null,
                    "ConnectionType": 1,
                    "loading": {
                        "current": 10,
                        "powerFactor": 1,
                        "thirdHarmonic": 0
                    }
                };
                break;
            }
            case "DistributionBoard": {
                componentEnd = "AddDistributionBoardToProject";
                body = {
                    "ProjectId": projectId,
                    "Name": "New Distribution board",
                    "Discriminator": "DistributionBoard",
                    "Description": "Load - 1_Desc_New",
                    "hasNeutral": false,
                    "Function": "Test",
                    "ModelNo": "Test",
                    "Location": "Test",
                    "NoOfWays": 10,
                    "ConnectionType": 1
                };
                break;
            }
            default: {
                throw new Error(`Unrecognised component type ${componentType}`);
            }

        }
        let url = `${this.env.createEvent_URI}/${componentEnd}`;
        return this.httpClient.post(url, body, { responseType: 'text' });
    }

    createProject(name: string, regulation: Regulation): Observable<CreateProjectResponse> {
        let body = {
            name: name,
            regulation: regulation
        };

        let url = `${this.env.createEvent_URI}/CreateProject`;
        return this.httpClient.post<CreateProjectResponse>(url, body);
    }

    calculateProject(projectId: string, networkIds: string[]): Observable<any>{
        let body = {
            projectId: projectId,
            networkIds: networkIds
        };

        let url = `${this.env.createEvent_URI}/RequestCalculate`;
        return this.httpClient.post(url, body);
    }

    createConnection(projectId: string, component1Id: string, component1ConnectorId: string, component2Id: string, component2ConnectorId: string): Observable<any> {
        let body = {
            projectId: projectId,
            component1Id: component1Id,
            component1ConnectorId: component1ConnectorId,
            component2Id: component2Id,
            component2ConnectorId: component2ConnectorId
        };

        let url = `${this.env.createEvent_URI}/ConnectComponents`;
        return this.httpClient.post(url, body);
    }

    deleteConnection(projectId: string, component1Id: string, component1ConnectorId: string, component2Id: string, component2ConnectorId: string): Observable<any> {
        let body = {
            projectId: projectId,
            component1Id: component1Id,
            component1ConnectorId: component1ConnectorId,
            component2Id: component2Id,
            component2ConnectorId: component2ConnectorId
        };

        let url = `${this.env.createEvent_URI}/DisconnectComponents`;
        return this.httpClient.post(url, body);
    }

    deleteProject(projectId: string): Observable<any> {
        let body = {
            projectId: projectId
        };

        let url = `${this.env.createEvent_URI}/DeleteProject`;
        return this.httpClient.post(url, body);
    }
}