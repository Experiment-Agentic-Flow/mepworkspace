import { Injectable, Inject } from "@angular/core"
import { HttpClient } from "@angular/common/http"
import { Location } from "@angular/common"
import { Observable } from "rxjs/Observable"
import { AreaAndSetNames } from "./AreaAndSetNames"
import { EntityServiceClient } from "../../../common/serviceClients/EntityServiceClient"
import { SmartCategoryQuestionDto } from "../dto/SmartCategoryQuestion"
import { SmartCategoryLookupDto } from "../dto/SmartCategoryLookup"
import { SmartCategoryAnswerDto } from "../dto/SmartCategoryAnswer"
import { LegacyTwineConfigService, LegacyTwineConfig } from "apps/oldtwine/src/legacyTwineConfig";

// Just for DI
@Injectable({ providedIn: "root" })
export class SmartCategoryQuestionServiceClient extends EntityServiceClient<SmartCategoryQuestionDto> {
    constructor(client: HttpClient, location: Location,
        @Inject(LegacyTwineConfigService) legacyTwineConfig: LegacyTwineConfig) {
        super(AreaAndSetNames.smartCategoryQuestionSetName, AreaAndSetNames.estimatingAreaName, client, location, legacyTwineConfig);
    }

    getByType(entityType: string): Observable<any> {
        return this.getRequest(`${this.baseRequestUri}/getbytype?entityType=${entityType}`);
    }
}

@Injectable({ providedIn: "root" })
export class SmartCategoryLookupServiceClient extends EntityServiceClient<SmartCategoryLookupDto> {
    constructor(client: HttpClient, location: Location,
        @Inject(LegacyTwineConfigService) legacyTwineConfig: LegacyTwineConfig) {
        super(AreaAndSetNames.smartCategoryLookupSetName, AreaAndSetNames.estimatingAreaName, client, location, legacyTwineConfig);
    }
}

@Injectable({ providedIn: "root" })
export class SmartCategoryAnswerServiceClient extends EntityServiceClient<SmartCategoryAnswerDto> {
    constructor(client: HttpClient, location: Location,
        @Inject(LegacyTwineConfigService) legacyTwineConfig: LegacyTwineConfig) {
        super(AreaAndSetNames.smartCategoryAnswerSetName, AreaAndSetNames.estimatingAreaName, client, location, legacyTwineConfig);
    }

    getForEntity(id: number, guid: string): Observable<SmartCategoryAnswerDto[]> {
        const requestTarget = `${this.baseRequestUri}/${id}/entity?entityType=${guid}`;
        return this.getRequest(requestTarget);
    }

    add(value: SmartCategoryAnswerDto): Observable<SmartCategoryAnswerDto> {
        // Double check these are set
        // TODO: Remove when callers are familiar
        if (!value.entityType)
            throw "entityType is required when answering question";
        if (!value.entityId)
            throw "entityId is also required when answering question";
        return super.add(value);
    }
}

// Names of system category questions (English only)
export const systemQuestionNames = {
    estimateType: "EstimateType",
    leadEstimator: "LeadEstimator",
    projectDuration: "ProjectDuration",
    baseCurrency: "BaseCurrency"
}
