import { Injectable, Inject, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  LaborPayloadModel,
  EquipmentPayloadModel,
  GeneralExpensePayloadModel,
  ContractPayloadModel,
  FinalPricingPayloadModel,
  FinalPricingAdjustmentResponse,
  FinalPricingTOMmodel,
  AllLaborPayloadModel,
  BreakdownPayloadModel,
  BreakdownsPayload,
  CloseoutQuote,
  CloseoutQuoteResponse,
} from '../models/index';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { CLOSEOUT_CONFIG_BASE_URI } from '@hcworkspace/hcui/closeout/tokens';
import {
  CostAllocation,
  CostAllocationResponse,
  DeleteWbsCostAllocationRequest,
  UpdateWbsCostAllocation,
} from '@hcworkspace/hcui/closeout/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
@Injectable({
  providedIn: 'root',
})
export class CloseoutService {
  private readonly estimatesApi = inject(EstimatesApi);

  constructor(
    @Inject(CLOSEOUT_CONFIG_BASE_URI) private closeoutBaseUri,

    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemBaseURI,
    private httpClient: HttpClient
  ) {}

  //BEGIN LABOR
  //this handles the button text of Start or Review on the libs>closeout>labor>labor.component
  getLabor(estimateId): Observable<LaborPayloadModel> {
    return this.httpClient.get<LaborPayloadModel>(this.closeoutBaseUri + '/labor/' + estimateId);
  }

  getTotalLabor(estimateId): Observable<AllLaborPayloadModel> {
    return this.httpClient.get<AllLaborPayloadModel>(this.closeoutBaseUri + '/labor/completelabor/' + estimateId);
  }

  saveLabor(labor: LaborPayloadModel): Observable<LaborPayloadModel> {
    return this.httpClient.post<LaborPayloadModel>(this.closeoutBaseUri + '/labor', labor);
  }

  getTotalLaborFromLineItem(estimateId: string): Observable<number> {
    return this.httpClient.get<number>(`${this.estimateLineItemBaseURI}/v1/${estimateId}/view/total-labor`);
  }

  getLaborBreakdown(estimateId: string): Observable<any> {
    return this.httpClient.get<any>(`${this.estimateLineItemBaseURI}/v1/${estimateId}/view/labor-breakdown`);
  }
  //END LABOR

  //BEGIN EQUIPMENT
  getEquipment(estimateId: string): Observable<EquipmentPayloadModel> {
    return this.httpClient.get<EquipmentPayloadModel>(this.closeoutBaseUri + '/equipment/' + estimateId);
  }

  saveEquipment(equipment: EquipmentPayloadModel): Observable<EquipmentPayloadModel> {
    return this.httpClient.post<EquipmentPayloadModel>(this.closeoutBaseUri + '/equipment', equipment);
  }
  //END EQUIPMENT

  //BEGIN GENERAL EXPENSE
  getGeneralExpense(estimateId: string): Observable<GeneralExpensePayloadModel> {
    return this.httpClient.get<GeneralExpensePayloadModel>(this.closeoutBaseUri + '/generalexpense/' + estimateId);
  }

  saveGeneralExpense(generalexpense: GeneralExpensePayloadModel): Observable<GeneralExpensePayloadModel> {
    return this.httpClient.post<GeneralExpensePayloadModel>(this.closeoutBaseUri + '/generalexpense', generalexpense);
  }
  //END GENERAL EXPENSE

  //BEGIN SUBCONTRACTORS
  getSub(estimateId): Observable<ContractPayloadModel> {
    return this.httpClient.get<ContractPayloadModel>(this.closeoutBaseUri + '/subcontractor/' + estimateId);
  }

  saveSub(labor: ContractPayloadModel): Observable<ContractPayloadModel> {
    return this.httpClient.post<ContractPayloadModel>(this.closeoutBaseUri + '/subcontractor', labor);
  }
  //END SUBCONTRACTORS

  //BEGIN FINAL PRICING
  getFinalPricing(estimateId): Observable<FinalPricingPayloadModel> {
    return this.httpClient.get<FinalPricingPayloadModel>(this.closeoutBaseUri + '/finalpricing/' + estimateId);
  }

  saveFinalPricing(finalPricingPayloadModel: FinalPricingPayloadModel): Observable<FinalPricingPayloadModel> {
    return this.httpClient.post<FinalPricingPayloadModel>(
      this.closeoutBaseUri + '/finalpricing',
      finalPricingPayloadModel
    );
  }

  adjustRentalEquipment(payload: FinalPricingPayloadModel): Observable<FinalPricingAdjustmentResponse> {
    const headers = new HttpHeaders().set('skipLicense', '');
    return this.httpClient.post<FinalPricingAdjustmentResponse>(
      this.closeoutBaseUri + '/finalpricing/rentalequipment',
      payload,
      { headers }
    );
  }

  adjustGeneralExpense(payload: FinalPricingPayloadModel): Observable<FinalPricingAdjustmentResponse> {
    const headers = new HttpHeaders().set('skipLicense', '');
    return this.httpClient.post<FinalPricingAdjustmentResponse>(
      this.closeoutBaseUri + '/finalpricing/generalexpense',
      payload,
      { headers }
    );
  }

  adjustSubContractor(payload: FinalPricingPayloadModel): Observable<FinalPricingAdjustmentResponse> {
    const headers = new HttpHeaders().set('skipLicense', '');
    return this.httpClient.post<FinalPricingAdjustmentResponse>(
      this.closeoutBaseUri + '/finalpricing/subcontractor',
      payload,
      { headers }
    );
  }

  updateMaterialPricing(payload: FinalPricingPayloadModel): Observable<FinalPricingTOMmodel> {
    const headers = new HttpHeaders().set('skipLicense', '');
    return this.httpClient.post<FinalPricingTOMmodel>(this.closeoutBaseUri + '/finalpricing/material', payload, {
      headers,
    });
  }

  updateLaborPricing(payload: FinalPricingPayloadModel): Observable<FinalPricingTOMmodel> {
    const headers = new HttpHeaders().set('skipLicense', '');
    return this.httpClient.post<FinalPricingTOMmodel>(this.closeoutBaseUri + '/finalpricing/labor', payload, {
      headers,
    });
  }

  updateFinalPricingTotals(payload: FinalPricingPayloadModel): Observable<FinalPricingTOMmodel> {
    const headers = new HttpHeaders().set('skipLicense', '');
    return this.httpClient.post<FinalPricingTOMmodel>(this.closeoutBaseUri + '/finalpricing/totals', payload, {
      headers,
    });
  }

  getTotalPriceFromLineItem(estimateId: string): Observable<number> {
    return this.httpClient.get<number>(`${this.estimateLineItemBaseURI}/v1/${estimateId}/view/total-price/`);
  }
  //END FINAL PRICING

  //BEGIN BREAKDOWN
  getBreakdown(estimateId): Observable<BreakdownPayloadModel> {
    return this.httpClient.get<BreakdownPayloadModel>(this.closeoutBaseUri + '/breakdown/' + estimateId);
  }

  saveBreakdown(labor: BreakdownPayloadModel): Observable<BreakdownPayloadModel> {
    return this.httpClient.post<BreakdownPayloadModel>(this.closeoutBaseUri + '/breakdown', labor);
  }
  //END BREAKDOWN

  //START CLOSEOUT USING LINE ITEM DATA
  getTotalLaborUsingLineItemData(estimateId: string, payload: BreakdownsPayload): Observable<AllLaborPayloadModel> {
    return this.httpClient.post<AllLaborPayloadModel>(
      this.closeoutBaseUri + '/v2/labor/completelabor/' + estimateId,
      payload
    );
  }

  saveLaborUsingLineItemData(labor: LaborPayloadModel): Observable<LaborPayloadModel> {
    return this.httpClient.post<LaborPayloadModel>(this.closeoutBaseUri + '/v2/labor', labor);
  }

  getBreakdownUsingLineItemData(estimateId: string, payload: BreakdownsPayload): Observable<BreakdownPayloadModel> {
    return this.httpClient.post<BreakdownPayloadModel>(this.closeoutBaseUri + '/v2/breakdown/' + estimateId, payload);
  }

  saveBreakdownUsingLineItemData(payload: BreakdownPayloadModel): Observable<BreakdownPayloadModel> {
    return this.httpClient.post<BreakdownPayloadModel>(this.closeoutBaseUri + '/v2/breakdown/', payload);
  }

  getFinalPricingUsingLineItemData(
    estimateId: string,
    lineItemPayload: BreakdownsPayload
  ): Observable<FinalPricingPayloadModel> {
    return this.httpClient.post<FinalPricingPayloadModel>(
      this.closeoutBaseUri + '/v2/finalpricing/' + estimateId,
      lineItemPayload
    );
  }

  updateMaterialPricingUsingLineItemData(payload: FinalPricingPayloadModel): Observable<FinalPricingTOMmodel> {
    const headers = new HttpHeaders().set('skipLicense', '');
    return this.httpClient.post<FinalPricingTOMmodel>(this.closeoutBaseUri + '/v2/finalpricing/material', payload, {
      headers,
    });
  }

  updateLaborPricingUsingLineItemData(payload: FinalPricingPayloadModel): Observable<FinalPricingTOMmodel> {
    const headers = new HttpHeaders().set('skipLicense', '');
    return this.httpClient.post<FinalPricingTOMmodel>(this.closeoutBaseUri + '/v2/finalpricing/labor', payload, {
      headers,
    });
  }

  adjustRentalEquipmentUsingLineItemData(
    payload: FinalPricingPayloadModel
  ): Observable<FinalPricingAdjustmentResponse> {
    const headers = new HttpHeaders().set('skipLicense', '');
    return this.httpClient.post<FinalPricingAdjustmentResponse>(
      this.closeoutBaseUri + '/v2/finalpricing/rentalequipment',
      payload,
      { headers }
    );
  }

  adjustGeneralExpenseUsingLineItemData(payload: FinalPricingPayloadModel): Observable<FinalPricingAdjustmentResponse> {
    const headers = new HttpHeaders().set('skipLicense', '');
    return this.httpClient.post<FinalPricingAdjustmentResponse>(
      this.closeoutBaseUri + '/v2/finalpricing/generalexpense',
      payload,
      { headers }
    );
  }

  adjustSubContractorUsingLineItemData(payload: FinalPricingPayloadModel): Observable<FinalPricingAdjustmentResponse> {
    const headers = new HttpHeaders().set('skipLicense', '');
    return this.httpClient.post<FinalPricingAdjustmentResponse>(
      this.closeoutBaseUri + '/v2/finalpricing/subcontractor',
      payload,
      { headers }
    );
  }

  adjustQuotesPricingUsingLineItemData(payload: FinalPricingPayloadModel): Observable<FinalPricingAdjustmentResponse> {
    const headers = new HttpHeaders().set('skipLicense', '');
    return this.httpClient.post<FinalPricingAdjustmentResponse>(
      this.closeoutBaseUri + '/v2/finalpricing/quotes',
      payload,
      { headers }
    );
  }

  updateFinalPricingTotalsUsingLineItemData(payload: FinalPricingPayloadModel): Observable<FinalPricingTOMmodel> {
    const headers = new HttpHeaders().set('skipLicense', '');
    return this.httpClient.post<FinalPricingTOMmodel>(this.closeoutBaseUri + '/v2/finalpricing/totals', payload, {
      headers,
    });
  }
  //END CLOSEOUT USING LINE ITEM DATA

  getCostAllocation(estimateId: string): Observable<CostAllocationResponse> {
    return this.httpClient.get<CostAllocationResponse>(`${this.closeoutBaseUri}/costallocation/${estimateId}`);
  }

  updateCostAllocation(update: UpdateWbsCostAllocation[]): Observable<CostAllocation[]> {
    const estimateId = this.estimatesApi.selectedEstimateId();
    return this.httpClient.post<CostAllocation[]>(`${this.closeoutBaseUri}/costallocation`, {
      updateWbsCostAllocations: update,
      estimateId,
    });
  }

  deleteCostAllocation(deleteWbsCostAllocationRequest: DeleteWbsCostAllocationRequest): Observable<boolean> {
    return this.httpClient.delete<boolean>(`${this.closeoutBaseUri}/costallocation`, {
      body: deleteWbsCostAllocationRequest,
    });
  }
}
