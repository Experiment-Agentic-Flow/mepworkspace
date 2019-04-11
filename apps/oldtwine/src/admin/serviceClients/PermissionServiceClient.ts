import { Injectable } from "@angular/core"
import { HttpClient } from "@angular/common/http"
import { Location } from "@angular/common"
import { AdminAreaAndSetNames } from "./AdminAreaAndSetNames"
import { EntityServiceClient } from "../../common/serviceClients/EntityServiceClient";
//import { ProjectTypeDto } from "estimating/dto/ProjectType"

// Just for DI
// TODO: PermissionDto
@Injectable({ providedIn: "root" })
export class PermissionServiceClient extends EntityServiceClient<any> {
    constructor(client: HttpClient, location: Location) {
        super(AdminAreaAndSetNames.permissionSetName, AdminAreaAndSetNames.commonAreaName, client, location);
    }
}
