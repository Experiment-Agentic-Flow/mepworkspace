import { HttpClient } from "@angular/common/http"
import { Location } from "@angular/common";
import { Observable } from "rxjs"
import { SetAndAreaServiceClient } from "./ApiHttpClientBase"

export class EntityServiceClient<T> extends SetAndAreaServiceClient {
    public constructor(setName: string, area: string, client: HttpClient, location: Location) {
        super(setName, area, client, location);
    }

    get(): Observable<T[]> {
        return this.getRequest(this.baseRequestUri);
    }

    getById(id: number): Observable<T> {
        const requestTarget = `${this.baseRequestUri}/${id}`;
        return this.getRequest(requestTarget);
    }
    
    add(value: T): Observable<T> {
        return this.postRequest<T>(this.baseRequestUri, value);
    }

    update(id: number, values: T): Observable<T>
    {
        const requestTarget = `${this.baseRequestUri}/${id}`;
        return this.patchRequest<T>(requestTarget, values);
    }

    delete(id: number): Observable<T> {
        const requestTarget = `${this.baseRequestUri}/${id}`;
        return this.deleteRequest(requestTarget);
    }

    // Experiment only
    hardDelete(id: number): Observable<T> {
        const requestTarget = `${this.baseRequestUri}/${id}/hard`;
        return this.deleteRequest(requestTarget);
    }
}
