import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AllLaborPayloadModel} from '../models/index';
import { CloseoutConfig } from '../config/closeoutConfig';
@Injectable({
  providedIn: 'root'
})
export class CloseoutBasedLineItemService {

  constructor(@Inject(CloseoutConfig) private config: CloseoutConfig, private httpClient: HttpClient) { }

  getTotalLabor(estimateId: string): Observable<AllLaborPayloadModel> {
    return this.httpClient.get<AllLaborPayloadModel>(this.config.estimateLineItemURI + '/labor/completelabor/' + estimateId);
  }
}
