import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  LaborPayloadModel, EquipmentPayloadModel, GeneralExpensePayloadModel, ContractPayloadModel,
  FinalPricingPayloadModel, FinalPricingAdjustmentResponse, FinalPricingTOMmodel, AllLaborPayloadModel,
  BreakdownPayloadModel,
  BreakdownsPayload
} from '../models/index';
import { CloseoutConfig } from '../config/closeoutConfig';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';

@Injectable({
  providedIn: 'root'
})
export class CloseoutService {

  constructor(@Inject(CloseoutConfig) private config: CloseoutConfig,
  @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemBaseURI,
    private httpClient: HttpClient) { }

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

  saveLabor(labor: LaborPayloadModel): Observable<LaborPayloadModel> {
    return this.httpClient.post<LaborPayloadModel>(this.config.closeoutURI + '/labor', labor);
  }

  getTotalLaborFromLineItem(estimateId: string): Observable<number> {
    return this.httpClient.get<number>(`${this.estimateLineItemBaseURI}/labor/total/${estimateId}`);
  }

  getLaborDetailFromLineItem(estimateId: string): Observable<any> {
    return this.httpClient.get<any>(`${this.estimateLineItemBaseURI}/labor/detail/${estimateId}`);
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

  getTotalPriceFromLineItem(estimateId: string): Observable<number> {
    return this.httpClient.get<number>(`${this.estimateLineItemBaseURI}/price/total/${estimateId}`);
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

  //START CLOSEOUT USING LINE ITEM DATA
  getTotalLaborUsingLineItemData(estimateId: string, payload: BreakdownsPayload): Observable<AllLaborPayloadModel> {
    return this.httpClient.post<AllLaborPayloadModel>(
      this.config.closeoutURI +
        '/v2/labor/completelabor/' +
        estimateId, payload
    );
  }

  saveLaborUsingLineItemData(labor: LaborPayloadModel): Observable<LaborPayloadModel> {
    return this.httpClient.post<LaborPayloadModel>(this.config.closeoutURI + '/v2/labor', labor);
  }

  getBreakdownUsingLineItemData(estimateId: string, payload: BreakdownsPayload): Observable<BreakdownPayloadModel> {
    return this.httpClient.post<BreakdownPayloadModel>(
      this.config.closeoutURI + '/v2/breakdown/' + estimateId,
      payload
    );
  }

  saveBreakdownUsingLineItemData(payload: BreakdownPayloadModel): Observable<BreakdownPayloadModel> {
    return this.httpClient.post<BreakdownPayloadModel>(this.config.closeoutURI + '/v2/breakdown/', payload);
  }

  getFinalPricingUsingLineItemData(estimateId: string, lineItemPayload: BreakdownsPayload): Observable<FinalPricingPayloadModel> {
    return this.httpClient.post<FinalPricingPayloadModel>(
      this.config.closeoutURI +
        '/v2/finalpricing/' +
        estimateId, lineItemPayload
    );
  }

  updateMaterialPricingUsingLineItemData(payload: FinalPricingPayloadModel): Observable<FinalPricingTOMmodel> {
    const headers = new HttpHeaders().set("skipLicense", "");
    return this.httpClient.post<FinalPricingTOMmodel>(this.config.closeoutURI + '/v2/finalpricing/material', payload, { headers });
  }

  updateLaborPricingUsingLineItemData(payload: FinalPricingPayloadModel): Observable<FinalPricingTOMmodel> {
    const headers = new HttpHeaders().set("skipLicense", "");
    return this.httpClient.post<FinalPricingTOMmodel>(this.config.closeoutURI + '/v2/finalpricing/labor', payload, { headers });
  }

  adjustRentalEquipmentUsingLineItemData(payload: FinalPricingPayloadModel): Observable<FinalPricingAdjustmentResponse> {
    const headers = new HttpHeaders().set("skipLicense", "");
    return this.httpClient.post<FinalPricingAdjustmentResponse>(this.config.closeoutURI + '/v2/finalpricing/rentalequipment', payload, { headers });
  }

  adjustGeneralExpenseUsingLineItemData(payload: FinalPricingPayloadModel): Observable<FinalPricingAdjustmentResponse> {
    const headers = new HttpHeaders().set("skipLicense", "");
    return this.httpClient.post<FinalPricingAdjustmentResponse>(this.config.closeoutURI + '/v2/finalpricing/generalexpense', payload, { headers });
  }

  adjustSubContractorUsingLineItemData(payload: FinalPricingPayloadModel): Observable<FinalPricingAdjustmentResponse> {
    const headers = new HttpHeaders().set("skipLicense", "");
    return this.httpClient.post<FinalPricingAdjustmentResponse>(this.config.closeoutURI + '/v2/finalpricing/subcontractor', payload, { headers });
  }

  updateFinalPricingTotalsUsingLineItemData(payload: FinalPricingPayloadModel): Observable<FinalPricingTOMmodel> {
    const headers = new HttpHeaders().set("skipLicense", "");
    return this.httpClient.post<FinalPricingTOMmodel>(this.config.closeoutURI + '/v2/finalpricing/totals', payload, { headers });
  }

  //END CLOSEOUT USING LINE ITEM DATA
}
