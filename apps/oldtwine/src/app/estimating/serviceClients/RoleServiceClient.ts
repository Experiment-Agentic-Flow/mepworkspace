import { Injectable } from "@angular/core"
import { HttpClient } from "@angular/common/http"
import { Location } from "@angular/common"
import { Observable } from "rxjs"
import { AreaAndSetNames } from "./AreaAndSetNames"
import { EntityServiceClient } from "../../../common/serviceClients/EntityServiceClient"
import { RoleDto } from "../../../common/dto/Role"

// Just for DI
@Injectable({ providedIn: "root" })
export class RoleServiceClient extends EntityServiceClient<RoleDto> {
    constructor(client: HttpClient, location: Location) {
        super(AreaAndSetNames.roleSetName, AreaAndSetNames.commonAreaName, client, location);
    }

    // Cache
    // TODO: Receive notifications or refresh cache from time to time
    roles: RoleDto[] = [];
}
