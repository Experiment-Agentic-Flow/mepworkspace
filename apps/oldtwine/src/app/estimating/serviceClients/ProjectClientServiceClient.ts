import { Injectable } from "@angular/core"
import { HttpClient } from "@angular/common/http"
import { Location } from "@angular/common"
import { AreaAndSetNames } from "./AreaAndSetNames"
import { EntityServiceClient } from "../../../common/serviceClients/EntityServiceClient"
import { ProjectClientDto } from "../dto/ProjectClient"

// Just for DI. It's for company actually
@Injectable({ providedIn: "root" })
export class ProjectClientServiceClient extends EntityServiceClient<ProjectClientDto> {
    constructor(client: HttpClient, location: Location) {
        super(AreaAndSetNames.projectClientSetName, AreaAndSetNames.estimatingAreaName, client, location);
    }
}
