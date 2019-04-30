import { Injectable, Inject } from "@angular/core"
import { HttpClient } from "@angular/common/http"
import { Location } from "@angular/common"
import { AreaAndSetNames } from "./AreaAndSetNames"
import { EntityServiceClient } from "../../../common/serviceClients/EntityServiceClient"
import { ProjectArchitectDto } from "../dto/ProjectArchitect"
import { LegacyTwineConfigService, LegacyTwineConfig } from "apps/oldtwine/src/legacyTwineConfig";

@Injectable({ providedIn: "root" })
export class ProjectArchitectServiceClient extends EntityServiceClient<ProjectArchitectDto> {
    constructor(client: HttpClient, location: Location,
        @Inject(LegacyTwineConfigService) legacyTwineConfig: LegacyTwineConfig) {
        super(AreaAndSetNames.projectArchitectSetName, AreaAndSetNames.estimatingAreaName, client, location, legacyTwineConfig);
    }

    // (ED - 092518) I just added this because it fixed an intellisense issue
    // in EstimatingModule related to this class.  For some reason, adding a
    // member to this class made it go away.  Perhaps something that will be
    // fixed in a future version of resharper.
    getEntityTypeId(): string {
        return ProjectArchitectDto.typeId;
    }
}
