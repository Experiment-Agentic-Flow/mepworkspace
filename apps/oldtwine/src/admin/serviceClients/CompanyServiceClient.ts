import { Injectable, Inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Location } from "@angular/common";
import { Observable } from "rxjs";
import { CompanyDto } from "../../common/dto/Company";
import { AdminAreaAndSetNames } from "../serviceClients/AdminAreaAndSetNames";
import { SetAndAreaServiceClient } from "../../common/serviceClients/ApiHttpClientBase";
import { LegacyTwineConfigService, LegacyTwineConfig } from "../../legacyTwineConfig";

@Injectable({ providedIn: "root" })
export class CompanyServiceClient extends SetAndAreaServiceClient {

    constructor(
        client: HttpClient,
        location: Location,
        @Inject(LegacyTwineConfigService) private readonly legacyTwineConfig: LegacyTwineConfig) {
        super(
            AdminAreaAndSetNames.companySetName,
            AdminAreaAndSetNames.commonAreaName,
            client,
            location,
            legacyTwineConfig);
    }

    get(): Observable<CompanyDto> {
        return this.getRequest<CompanyDto>(this.baseRequestUri);
    }

    update(values: CompanyDto): Observable<CompanyDto> {
        return this.patchRequest<CompanyDto>(this.baseRequestUri, values);
    }

    getLogo(): Observable<string> {
        const request = `${this.baseRequestUri}/logo`;
        return this.getRequest<string>(request);
    }

    setLogo(data: FormData): Observable<string> {
        const request = `${this.baseRequestUri}/logo`;
        return this.putRequestWithReturn<FormData, string>(request, data);
    }
}
