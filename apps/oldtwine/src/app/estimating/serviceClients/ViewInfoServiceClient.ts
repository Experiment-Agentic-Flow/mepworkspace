import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';
import { Observable } from "rxjs";
import { AreaAndSetNames } from './AreaAndSetNames';
import { EntityServiceClient } from '../../../common/serviceClients/EntityServiceClient';
import { ViewInfoDto } from '../../../common/dto/ViewInfo';

// Required for API test on client side
@Injectable({ providedIn: "root" })
export class ViewInfoServiceClient extends EntityServiceClient<ViewInfoDto> {
    constructor(client: HttpClient, location: Location) {
        super(AreaAndSetNames.viewInfoSetName, AreaAndSetNames.commonAreaName, client, location);
    }

    addViewInfo(viewInfoDto: ViewInfoDto): Observable<ViewInfoDto> {
        return this.postRequest<ViewInfoDto>(this.baseRequestUri, viewInfoDto);
    }

    updateViewInfo(viewInfoDto: ViewInfoDto): Observable<ViewInfoDto> {
        return this.patchRequest<ViewInfoDto>(this.baseRequestUri, viewInfoDto);
    }

    getNameTypeValueList(): Observable<ViewInfoDto[]> {
        return this.getRequest<ViewInfoDto[]>(this.baseRequestUri);
    }
}
