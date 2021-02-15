import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AllLaborPayloadModel, CloseoutConfig } from '../..';

@Injectable({
  providedIn: 'root'
})
export class CloseoutBasedLineItemService {

  constructor(@Inject(CloseoutConfig) private config: CloseoutConfig, private httpClient: HttpClient) { }

  getTotalLabor(estimateId: string): Observable<AllLaborPayloadModel> {
    return this.httpClient.get<AllLaborPayloadModel>(this.config.estimateLineItemURI + '/labor/completelabor/' + estimateId);
  }
}
