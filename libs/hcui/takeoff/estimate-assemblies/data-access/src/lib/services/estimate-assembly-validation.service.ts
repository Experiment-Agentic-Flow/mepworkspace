import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EstimateAssemblyValidationService {
  constructor(
    private httpClient: HttpClient
  ) {}

  estimateAssemblyExists(itemId: string, estimateId: string, itemDescription: string) {
    const encodedDescription = encodeURIComponent(itemDescription);
    return of(false);
    // return this.httpClient.get(
    //   `${this.estimateAssembliesConfig.estimateLineItemURI}/estimateassembly/records/exists` +
    //     `?itemId=${itemId}` +
    //     `&estimateId=${estimateId}` +
    //     `&itemDescription=${encodedDescription}`
    // );
  }
}
