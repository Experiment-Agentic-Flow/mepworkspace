import { Inject, Injectable } from '@angular/core';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { Store } from '@ngrx/store';
import { QuantityTakeoffPartialState } from '../+state/quantity-takeoff.reducer';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { ItemType, QuantityTakeoffItem, RestoreTakeoffQuantity } from '@hcworkspace/livecount/quantity-takeoff/model';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { TranslocoService } from '@ngneat/transloco';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { UpdateQuantityRequest } from '../models/request-options';

@Injectable({
  providedIn: 'root',
})
export class QuantityTakeoffService {
  constructor(
    @Inject(QUANTITY_TAKEOFF_BASE_URI) private quantityTakeoffBaseURI: string,
    private stateService: StateService,
    private httpClient: HttpClient,
    private translocoService: TranslocoService
  ) {}

  updateTakeoffItem(takeoffItem: UpdateQuantityRequest): Observable<boolean> {
    return this.httpClient.put<boolean>(`${this.quantityTakeoffBaseURI}/QuantityTakeoffItem`, takeoffItem, {
      headers: this.getHeaders(),
    });
  }

  addTakeoffItem(takeoffItem: QuantityTakeoffItem): Observable<boolean> {
    return this.httpClient.post<boolean>(`${this.quantityTakeoffBaseURI}/QuantityTakeoffItem`, takeoffItem, {
      headers: this.getHeaders(),
    });
  }

  getItemTypes(): ItemType[] {
    let itemTypeKeys = Object.keys(QuantityTakeoffItemType) as QuantityTakeoffItemType[];
    return itemTypeKeys.map((key) => ({
      id: key,
      name: this.translocoService.translate(`quantityTakeoffFeature.itemTypes.${key}`),
    }));
  }

  deleteTakeoffItem(id: string) {
    return this.httpClient.delete<string[]>(`${this.quantityTakeoffBaseURI}/QuantityTakeoffItem/${id}`);
  }

  getModel3DIndicesAssociatedWithTakeoffItem(estimateId: string, itemId: string): Observable<number[]> {
    return this.httpClient.get<number[]>(
      `${this.quantityTakeoffBaseURI}/QuantityTakeoffItem/3DModelElements?estimateId=${estimateId}&itemId=${itemId}`
    );
  }

  restoreTakeoffQuantity(restoreRequest: RestoreTakeoffQuantity) {
    return this.httpClient.put<boolean>(
      `${this.quantityTakeoffBaseURI}/QuantityTakeoffItem/restoreQuantity`,
      restoreRequest
    );
  }

  private getHeaders(): HttpHeaders {
    let header: HttpHeaders;
    this.stateService.accessToken$
      .pipe(take(1))
      .subscribe((token) => (header = new HttpHeaders({ Authorization: `Bearer ${token}` })));

    return header;
  }

  getPsetDefinitions(connectIds: string[]) {
    let params = new HttpParams();

    // Add each connectId as an indexed parameter (connectIds0, connectIds1, etc.)
    connectIds.forEach((id, index) => {
      params = params.append(`connectIds`, id);
    });

    return this.httpClient.get<any>(`${this.quantityTakeoffBaseURI}/connect3DModel/Properties`, { params });
  }

  getActiveProperties(estimateId: string): Observable<any> {
    return this.httpClient.get<any>(
      `${this.quantityTakeoffBaseURI}/QuantityTakeoffItem/ActiveProperties/${estimateId}`
    );
  }

  getChangeSetsForModels(jobModelsList: any[]): Observable<UpdateQuantityRequest[]> {
    let changeSetDetails: UpdateQuantityRequest[] = [
      {
        changeSet: ['{"count":{"value":5}}', '{"Volume,CalculatedGeometryValues":{"value":550}}'],
        estimateId: '848a5759-70e1-46b3-be1a-69c227e2f786',
        id: '1d545712-f308-273e-f9a7-8f9374041710_Basic Wall:Interior - 138mm Partition (1-hr):162381',
        parentId: undefined,
      },
      {
        changeSet: ['{"Area,CalculatedGeometryValues":{"value":4.5}}'],
        estimateId: '848a5759-70e1-46b3-be1a-69c227e2f786',
        id: '1d545712-f308-273e-f9a7-8f9374041710_Rectangular Mullion:30mm Square:166902',
        parentId: undefined,
      },
      {
        changeSet: ['{"count":{"value":"5"}}'],
        estimateId: '848a5759-70e1-46b3-be1a-69c227e2f786',
        id: '1d545712-f308-273e-f9a7-8f9374041710_27',
        parentId: '1d545712-f308-273e-f9a7-8f9374041710_Basic Wall:Interior - 138mm Partition (1-hr):157831',
      },
      {
        changeSet: ['{"Volume,CalculatedGeometryValues":{"value":60}}'],
        estimateId: '848a5759-70e1-46b3-be1a-69c227e2f786',
        id: '1d545712-f308-273e-f9a7-8f9374041710_20',
        parentId: '1d545712-f308-273e-f9a7-8f9374041710_Rectangular Mullion:30mm Square:167102',
      },
    ];
    return of(changeSetDetails);
    // return this.httpClient.post<UpdateQuantityRequest[]>(
    //   `${this.quantityTakeoffBaseURI}/QuantityTakeoffItem/ChangeSetsForModels`,
    //   jobModelsList,
    //   { headers: this.getHeaders() }
    // );
  }
}
