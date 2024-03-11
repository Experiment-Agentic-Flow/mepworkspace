import { Inject, Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { AddressRequest, AddressResponse } from "@hcworkspace/shared/platform/projects/model";
import { Observable } from "rxjs";
import { PROFILES_BASE_URI } from '@hcworkspace/shared/platform/projects/tokens';

@Injectable({
  providedIn: 'root'
})
export class ProfilesService {
  constructor(@Inject(PROFILES_BASE_URI) private baseUri: string, private httpClient: HttpClient) {}

  createAddress(createAddressRequest: AddressRequest) {
    return this.httpClient.post<string>(`${this.baseUri}/1.0/profiles/addresses`, createAddressRequest, { observe: 'response' });
  }

  getAddressByUuid(uuid: string): Observable<AddressResponse> {
    return this.httpClient.get<AddressResponse>(`${this.baseUri}/1.0/profiles/addresses/${uuid}`);
  }

  updateAddress(uuid: string, updateAddressRequest: AddressRequest) {
    const url = `${this.baseUri}/1.0/profiles/addresses/${uuid}`;

    return this.httpClient.put(url, updateAddressRequest, { observe: 'response' });
  }

  deleteAddress(uuid: string) {
    const url = `${this.baseUri}/1.0/profiles/addresses/${uuid}`;

    return this.httpClient.delete(url, { observe: 'response' });
  }
}
