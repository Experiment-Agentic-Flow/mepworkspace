import { Injectable, Inject } from "@angular/core"
import { HttpClient } from "@angular/common/http"
import { Location } from "@angular/common"
import { AreaAndSetNames } from "./AreaAndSetNames"
import { EntityServiceClient } from "../../../common/serviceClients/EntityServiceClient"
import { ProjectTypeDto } from "../dto/ProjectType"
import { LegacyTwineConfigService, LegacyTwineConfig } from "apps/oldtwine/src/legacyTwineConfig";

// Just for DI
@Injectable({ providedIn: "root" })
export class ProjectTypeServiceClient extends EntityServiceClient<ProjectTypeDto> {
    constructor(client: HttpClient, location: Location,
        @Inject(LegacyTwineConfigService) legacyTwineConfig: LegacyTwineConfig) {
        super(AreaAndSetNames.projectTypeSetName, AreaAndSetNames.estimatingAreaName, client, location, legacyTwineConfig);
    }
}
