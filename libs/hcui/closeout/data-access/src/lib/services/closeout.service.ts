import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  LaborPayloadModel, EquipmentPayloadModel, GeneralExpensePayloadModel, ContractPayloadModel,
  FinalPricingPayloadModel, FinalPricingAdjustmentResponse, FinalPricingTOMmodel, AllLaborPayloadModel,
  BreakdownPayloadModel
} from '../models/index';
import { CloseoutConfig } from '../config/closeoutConfig';
import { EstimateLineItemPayload } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root'
})
export class CloseoutService {

  constructor(@Inject(CloseoutConfig) private config: CloseoutConfig, private httpClient: HttpClient) { }

  duplicateCloseoutData(originalId: string, targetId: string) {
    return this.httpClient.get<boolean>(this.config.closeoutURI + '/estimate/copycloseout/' + originalId + '/' + targetId, { responseType: 'text' as 'json' });
  }

  //BEGIN LABOR
  //this handles the button text of Start or Review on the libs>closeout>labor>labor.component
  getLabor(estimateId): Observable<LaborPayloadModel> {
    return this.httpClient.get<LaborPayloadModel>(this.config.closeoutURI + '/labor/' + estimateId);
  }

  getTotalLabor(estimateId): Observable<AllLaborPayloadModel> {
    return this.httpClient.get<AllLaborPayloadModel>(this.config.closeoutURI + '/labor/completelabor/' + estimateId);
  }

  getTotalLaborUsingEstimateLineItemData(estimateId: string, payload: EstimateLineItemPayload): Observable<AllLaborPayloadModel> {
    return this.httpClient.post<AllLaborPayloadModel>(
      this.config.closeoutURI +
        '/v2/labor/completelabor/' +
        estimateId, payload
    );
  }

  saveLabor(labor: LaborPayloadModel): Observable<LaborPayloadModel> {
    return this.httpClient.post<LaborPayloadModel>(this.config.closeoutURI + '/labor', labor);
  }
  //END LABOR

  //BEGIN EQUIPMENT
  getEquipment(estimateId: string): Observable<EquipmentPayloadModel> {
    return this.httpClient.get<EquipmentPayloadModel>(this.config.closeoutURI + '/equipment/' + estimateId);
  }

  saveEquipment(equipment: EquipmentPayloadModel): Observable<EquipmentPayloadModel> {
    return this.httpClient.post<EquipmentPayloadModel>(this.config.closeoutURI + '/equipment', equipment);
  }
  //END EQUIPMENT

  //BEGIN GENERAL EXPENSE
  getGeneralExpense(estimateId: string): Observable<GeneralExpensePayloadModel> {
    return this.httpClient.get<GeneralExpensePayloadModel>(this.config.closeoutURI + '/generalexpense/' + estimateId);
  }

  saveGeneralExpense(generalexpense: GeneralExpensePayloadModel): Observable<GeneralExpensePayloadModel> {
    return this.httpClient.post<GeneralExpensePayloadModel>(this.config.closeoutURI + '/generalexpense', generalexpense);
  }
  //END GENERAL EXPENSE

  //BEGIN SUBCONTRACTORS
  getSub(estimateId): Observable<ContractPayloadModel> {
    return this.httpClient.get<ContractPayloadModel>(this.config.closeoutURI + '/subcontractor/' + estimateId);
  }

  saveSub(labor: ContractPayloadModel): Observable<ContractPayloadModel> {
    return this.httpClient.post<ContractPayloadModel>(this.config.closeoutURI + '/subcontractor', labor);
  }
  //END SUBCONTRACTORS

  //BEGIN FINAL PRICING
  getFinalPricing(estimateId): Observable<FinalPricingPayloadModel> {
    return this.httpClient.get<FinalPricingPayloadModel>(this.config.closeoutURI + '/finalpricing/' + estimateId);
  }

  saveFinalPricing(finalPricingPayloadModel: FinalPricingPayloadModel): Observable<FinalPricingPayloadModel> {
    return this.httpClient.post<FinalPricingPayloadModel>(this.config.closeoutURI + '/finalpricing', finalPricingPayloadModel);
  }

  adjustRentalEquipment(payload: FinalPricingPayloadModel): Observable<FinalPricingAdjustmentResponse> {
    const headers = new HttpHeaders().set("skipLicense", "");
    return this.httpClient.post<FinalPricingAdjustmentResponse>(this.config.closeoutURI + '/finalpricing/rentalequipment', payload, { headers });
  }

  adjustGeneralExpense(payload: FinalPricingPayloadModel): Observable<FinalPricingAdjustmentResponse> {
    const headers = new HttpHeaders().set("skipLicense", "");
    return this.httpClient.post<FinalPricingAdjustmentResponse>(this.config.closeoutURI + '/finalpricing/generalexpense', payload, { headers });
  }

  adjustSubContractor(payload: FinalPricingPayloadModel): Observable<FinalPricingAdjustmentResponse> {
    const headers = new HttpHeaders().set("skipLicense", "");
    return this.httpClient.post<FinalPricingAdjustmentResponse>(this.config.closeoutURI + '/finalpricing/subcontractor', payload, { headers });
  }

  updateMaterialPricing(payload: FinalPricingPayloadModel): Observable<FinalPricingTOMmodel> {
    const headers = new HttpHeaders().set("skipLicense", "");
    return this.httpClient.post<FinalPricingTOMmodel>(this.config.closeoutURI + '/finalpricing/material', payload, { headers });
  }

  updateLaborPricing(payload: FinalPricingPayloadModel): Observable<FinalPricingTOMmodel> {
    const headers = new HttpHeaders().set("skipLicense", "");
    return this.httpClient.post<FinalPricingTOMmodel>(this.config.closeoutURI + '/finalpricing/labor', payload, { headers });
  }

  updateFinalPricingTotals(payload: FinalPricingPayloadModel): Observable<FinalPricingTOMmodel> {
    const headers = new HttpHeaders().set("skipLicense", "");
    return this.httpClient.post<FinalPricingTOMmodel>(this.config.closeoutURI + '/finalpricing/totals', payload, { headers });
  }
  //END FINAL PRICING

  //BEGIN BREAKDOWN
  getBreakdown(estimateId): Observable<BreakdownPayloadModel> {
    return this.httpClient.get<BreakdownPayloadModel>(this.config.closeoutURI + '/breakdown/' + estimateId);
  }

  saveBreakdown(labor: BreakdownPayloadModel): Observable<BreakdownPayloadModel> {
    return this.httpClient.post<BreakdownPayloadModel>(this.config.closeoutURI + '/breakdown', labor);
  }
  //END BREAKDOWN
}
