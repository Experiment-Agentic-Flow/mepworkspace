import { HttpClient } from "@angular/common/http"
import { Location } from '@angular/common';
import { Observable } from "rxjs"
import { LegacyTwineConfig } from "../../legacyTwineConfig";

export class ApiHttpClientBase {
     constructor(
        protected client: HttpClient,
        protected location: Location,
        protected readonly _legacyTwineConfig: LegacyTwineConfig
    ) { }

    // CRUD (asynchrounous)
    protected getRequest<T>(requestTarget: string): Observable<T> {
        requestTarget = this.getApiUri(requestTarget);
        return this.client.get<T>(requestTarget);
    }

    protected postRequest<T>(requestTarget: string, value: T | undefined): Observable<T> {
        requestTarget = this.getApiUri(requestTarget);
        console.log(requestTarget);
        return this.client.post<T>(requestTarget, value);
    }

    protected patchRequest<T>(requestTarget: string, value: T): Observable<T> {
        requestTarget = this.getApiUri(requestTarget);
        return this.client.patch<T>(requestTarget, value);
    }

    protected putRequest<T>(requestTarget: string, value: T | undefined): Observable<T> {
        requestTarget = this.getApiUri(requestTarget);
        return this.client.put<T>(requestTarget, value);
    }

    protected putRequestWithReturn<TSend, TReceive>(requestTarget: string, value: TSend | undefined): Observable<TReceive> {
        requestTarget = this.getApiUri(requestTarget);
        return this.client.put<TReceive>(requestTarget, value);
    }

    protected deleteRequest<T>(requestTarget: string): Observable<T> {
        requestTarget = this.getApiUri(requestTarget);
        console.log(requestTarget);
        return this.client.delete<T>(requestTarget);
    }

    // Helpers
    protected getApiUri(requestTarget: string): string {
        return `${this._legacyTwineConfig.legacyTwineURI}/${this.api}/${requestTarget}`;
    }

    protected apiPath = "api";
    get api() { return this.apiPath; }

    logError(message: string, error: any) {
        console.log(message);
        console.log(error);
    }
}

export class AreaServiceClient extends ApiHttpClientBase {
    protected constructor(public area: string, client: HttpClient, location: Location, legacyTwineConfig: LegacyTwineConfig) {
        super(client, location, legacyTwineConfig);
        this._baseRequestUri = area;
    }

    // Components also use these
    get baseRequestUri(): string {
        return this._baseRequestUri;
    }

    get apiRequestUri(): string {
        return `${this._legacyTwineConfig.legacyTwineURI}/${this.api}/${this.baseRequestUri}`;
    }

    protected _baseRequestUri: string;
}

export class SetAndAreaServiceClient extends AreaServiceClient {
    protected constructor(public setName: string, area: string, client: HttpClient, location: Location, legacyTwineConfig: LegacyTwineConfig) {
        super(area, client, location, legacyTwineConfig);
        this._baseRequestUri = `${area}/${setName}`;
    }
}
