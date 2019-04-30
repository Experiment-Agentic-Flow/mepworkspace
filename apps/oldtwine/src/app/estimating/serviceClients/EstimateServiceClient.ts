import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';
import { Observable } from 'rxjs';
import { AreaAndSetNames } from './AreaAndSetNames';
import { EntityServiceClient } from '../../../common/serviceClients/EntityServiceClient';
import { EstimateDto } from '../dto/Estimate';
import { LegacyTwineConfigService, LegacyTwineConfig } from 'apps/oldtwine/src/legacyTwineConfig';

// Required for API test on client side
@Injectable({ providedIn: "root" })
export class EstimateServiceClient extends EntityServiceClient<EstimateDto> {
    constructor(client: HttpClient, location: Location,
        @Inject(LegacyTwineConfigService) legacyTwineConfig: LegacyTwineConfig) {
        super(AreaAndSetNames.estimateSetName, AreaAndSetNames.estimatingAreaName, client, location, legacyTwineConfig);
    }

    getForProject(projectId: number): Observable<EstimateDto[]> {
        const requestTarget = `${this.baseRequestUri}/project?projectId=${projectId}`;
        return this.getRequest(requestTarget);
    }

    addEstimate(estimate?: EstimateDto): Observable<EstimateDto> {
        if (estimate == undefined)
            estimate = {};

        return this.postRequest(this.baseRequestUri, estimate);
    }

    // Just get libraries' id, name, owner and date
    getCostLibraries(): Observable<EstimateDto[]> {
        const requestTarget = `${this.baseRequestUri}/costlibraries`;
        return this.getRequest(requestTarget);
    }

    // Add an estimate as a cost library with additional data in 1 call
    // data must have things like system WBS IDs and cost center names to add, and others like form/grid view.
    addCostLibrary(costLibrary: EstimateDto, data: object): Observable<EstimateDto> {
        // make sure this is true!
        costLibrary.isCostLibrary = true;

        return this.postRequest<object>(`${this.baseRequestUri}/addcostlibrary`, { estimate: costLibrary, data: data });
    }

    getEstimateForCostLibrary(id: number): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/costlibrary`;
        return this.getRequest(requestTarget);
    }

    addEstimateWithAnswers(estimate: EstimateDto, answers: object[]): Observable<EstimateDto> {
        return this.postRequest<object>(`${this.baseRequestUri}/addwithanswers`, { estimate: estimate, answers: answers });
    }

    UpdateEstimateWithAnswers(estimate: EstimateDto, answers: object[]): Observable<any> {
        return this.postRequest(`${this.baseRequestUri}/updatewithanswers`, { estimate: estimate, answers: answers });
    }

    importWinEstXmlEstimate(formData: FormData, projectId?: number): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/winestxml?projectId=${projectId}`;
        return this.postRequest(requestTarget, formData);
    }

    getEstimateForSpreadsheet(id: number): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/spreadsheet`;
        return this.getRequest(requestTarget);
    }

    getFiles(id: number): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/files`;
        return this.getRequest(requestTarget);
    }

    uploadFile(id: number, formData: FormData): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/file`;
        return this.postRequest(requestTarget, formData);
    }

    deleteFile(id: number, fileId: string): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/file?fileId=${fileId}`;
        return this.deleteRequest(requestTarget);
    }

    selectLogo(id: number, isLogo: boolean): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/selectlogo?isLogo=${isLogo}`;
        return this.getRequest(requestTarget);
    }

    selectImage(id: number, fileId: string): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/selectimage?fileId=${fileId}`;
        return this.getRequest(requestTarget);
    }
}
