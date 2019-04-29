import { Injectable, Inject } from "@angular/core"
import { HttpClient } from "@angular/common/http"
import { Location } from "@angular/common"
import { AreaAndSetNames } from "./AreaAndSetNames"
import { EntityServiceClient } from "../../../common/serviceClients/EntityServiceClient"
import { ProjectClientDto } from "../dto/ProjectClient"
import { LegacyTwineConfigService, LegacyTwineConfig } from "apps/oldtwine/src/legacyTwineConfig";

// Just for DI. It's for company actually
@Injectable({ providedIn: "root" })
export class ProjectClientServiceClient extends EntityServiceClient<ProjectClientDto> {
    constructor(client: HttpClient, location: Location,
        @Inject(LegacyTwineConfigService) legacyTwineConfig: LegacyTwineConfig) {
        super(AreaAndSetNames.projectClientSetName, AreaAndSetNames.estimatingAreaName, client, location, legacyTwineConfig);
    }
}
