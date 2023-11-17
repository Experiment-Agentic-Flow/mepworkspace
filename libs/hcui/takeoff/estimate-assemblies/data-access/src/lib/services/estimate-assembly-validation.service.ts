import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EstimateAssembliesConfig } from '../config/estimate-assemblies.config';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EstimateAssemblyValidationService {
  constructor(
    @Inject(EstimateAssembliesConfig) private estimateAssembliesConfig: EstimateAssembliesConfig,
    private httpClient: HttpClient
  ) {}

  estimateAssemblyExists(itemId: string, estimateId: string, itemDescription: string, sizeString: string) {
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
