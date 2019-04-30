import { Injectable, Inject } from "@angular/core"
import { HttpClient } from "@angular/common/http"
import { Location } from "@angular/common"
import { AreaAndSetNames } from "./AreaAndSetNames"
import { EntityServiceClient } from "../../../common/serviceClients/EntityServiceClient"
import { ActivityInfoDto } from "../../../common/dto/ActivityInfo"
import { Observable } from "rxjs/Observable";
import { LegacyTwineConfigService, LegacyTwineConfig } from "apps/oldtwine/src/legacyTwineConfig";

@Injectable({ providedIn: "root" })
export class ActivityServiceClient extends EntityServiceClient<ActivityInfoDto> {
    constructor(client: HttpClient, location: Location,
        @Inject(LegacyTwineConfigService) legacyTwineConfig: LegacyTwineConfig) {
        super(AreaAndSetNames.activitySetName, AreaAndSetNames.commonAreaName, client, location, legacyTwineConfig);
    }

    get(): Observable<any> {
        return this.getRequest(this.baseRequestUri);
    }

    getForProject(id): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/project/${id}`;
        return this.getRequest(requestTarget);
    }


    getEstimate(projectId: number): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/estimate?projectId=${projectId}`;
        return this.getRequest(requestTarget);
    }

}
