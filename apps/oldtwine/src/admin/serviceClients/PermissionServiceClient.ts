import { Injectable, Inject } from "@angular/core"
import { HttpClient } from "@angular/common/http"
import { Location } from "@angular/common"
import { AdminAreaAndSetNames } from "./AdminAreaAndSetNames"
import { EntityServiceClient } from "../../common/serviceClients/EntityServiceClient";
import { LegacyTwineConfigService, LegacyTwineConfig } from "../../legacyTwineConfig";
//import { ProjectTypeDto } from "estimating/dto/ProjectType"

// Just for DI
// TODO: PermissionDto
@Injectable({ providedIn: "root" })
export class PermissionServiceClient extends EntityServiceClient<any> {
    constructor(client: HttpClient, location: Location,
        @Inject(LegacyTwineConfigService) legacyTwineConfig: LegacyTwineConfig) {
        super(AdminAreaAndSetNames.permissionSetName, AdminAreaAndSetNames.commonAreaName, client, location, legacyTwineConfig);
    }
}
