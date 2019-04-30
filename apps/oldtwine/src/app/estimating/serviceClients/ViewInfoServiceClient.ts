import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';
import { Observable } from "rxjs";
import { AreaAndSetNames } from './AreaAndSetNames';
import { EntityServiceClient } from '../../../common/serviceClients/EntityServiceClient';
import { ViewInfoDto } from '../../../common/dto/ViewInfo';
import { LegacyTwineConfigService, LegacyTwineConfig } from 'apps/oldtwine/src/legacyTwineConfig';

// Required for API test on client side
@Injectable({ providedIn: "root" })
export class ViewInfoServiceClient extends EntityServiceClient<ViewInfoDto> {
    constructor(client: HttpClient, location: Location,
        @Inject(LegacyTwineConfigService) legacyTwineConfig: LegacyTwineConfig) {
        super(AreaAndSetNames.viewInfoSetName, AreaAndSetNames.commonAreaName, client, location, legacyTwineConfig);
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
