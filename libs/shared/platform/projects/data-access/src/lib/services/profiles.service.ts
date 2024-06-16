import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AddressRequest, AddressResponse } from '@hcworkspace/shared/platform/projects/model';
import { Observable } from 'rxjs';
import { PROFILES_BASE_URI } from '@hcworkspace/shared/platform/projects/tokens';
import { SourceEnum } from '@hcworkspace/sxui/procurement-projects/model';

@Injectable({
  providedIn: 'root',
})
export class ProfilesService {
  constructor(@Inject(PROFILES_BASE_URI) private baseUri: string, private httpClient: HttpClient) {}

  createAddress(address: AddressRequest, projectId: string) {
    const payload = {
      address,
      reference: {
        source: SourceEnum.Project,
        identifier: projectId,
      },
    };

    console.log(payload);

    return this.httpClient.post<string>(`${this.baseUri}/v1/addresses`, payload, { observe: 'response' });
  }

  getAddressByUuid(uuid: string): Observable<AddressResponse> {
    return this.httpClient.get<AddressResponse>(`${this.baseUri}/v1/addresses/${uuid}`);
  }

  updateAddress(addressId: string, updateAddressRequest: AddressRequest, projectId: string) {
    const url = `${this.baseUri}/v1/addresses/${addressId}`;

    const payload = {
      address: updateAddressRequest,
      reference: {
        source: SourceEnum.Project,
        identifier: projectId,
      },
    };

    return this.httpClient.put(url, payload, { observe: 'response' });
  }

  deleteAddress(uuid: string) {
    const url = `${this.baseUri}/v1/addresses/${uuid}`;

    return this.httpClient.delete(url, { observe: 'response' });
  }
}
