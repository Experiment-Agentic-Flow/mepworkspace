import { Injectable, Inject } from "@angular/core"
import { HttpClient } from "@angular/common/http"
import { Location } from "@angular/common"
import { Observable } from "rxjs"
import { AreaAndSetNames } from "./AreaAndSetNames"
import { EntityServiceClient } from "../../../common/serviceClients/EntityServiceClient"
import { RoleDto } from "../../../common/dto/Role"
import { LegacyTwineConfigService, LegacyTwineConfig } from "apps/oldtwine/src/legacyTwineConfig";

// Just for DI
@Injectable({ providedIn: "root" })
export class RoleServiceClient extends EntityServiceClient<RoleDto> {
    constructor(client: HttpClient, location: Location,
        @Inject(LegacyTwineConfigService) legacyTwineConfig: LegacyTwineConfig) {
        super(AreaAndSetNames.roleSetName, AreaAndSetNames.commonAreaName, client, location, legacyTwineConfig);
    }

    // Cache
    // TODO: Receive notifications or refresh cache from time to time
    roles: RoleDto[] = [];
}
