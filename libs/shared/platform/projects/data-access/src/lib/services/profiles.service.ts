import { Inject, Injectable } from "@angular/core";
import { ProfilesConfig } from "../config/profilesConfig";
import { HttpClient } from "@angular/common/http";
import { AddressRequest, AddressResponse } from "@hcworkspace/shared/platform/projects/model";
import { Observable } from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class ProfilesService {
  constructor(@Inject(ProfilesConfig) private config: ProfilesConfig, private httpClient: HttpClient) {}

  createAddress(createAddressRequest: AddressRequest) {
    return this.httpClient.post<string>(`${this.config.profilesURI}/addresses`, createAddressRequest, { observe: 'response' });
  }

  getAddressByUuid(uuid: string): Observable<AddressResponse> {
    return this.httpClient.get<AddressResponse>(`${this.config.profilesURI}/addresses/${uuid}`);
  }

  updateAddress(uuid: string, updateAddressRequest: AddressRequest) {
    const url = `${this.config.profilesURI}/addresses/${uuid}`;

    return this.httpClient.put(url, updateAddressRequest, { observe: 'response' });
  }

  deleteAddress(uuid: string) {
    const url = `${this.config.profilesURI}/addresses/${uuid}`;

    return this.httpClient.delete(url, { observe: 'response' });
  }
}
