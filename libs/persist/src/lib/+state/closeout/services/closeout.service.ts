import { EquipmentPayloadModel } from './../models/equipment';
import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { PersistConfig } from '../../../config/models/PersistConfig';
import { PersistConfigService } from '../../../config/services/persist-config.service';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { GeneralExpensePayloadModel } from '../models/generalExpense';
import { ContractPayloadModel } from '../models/subContractors';
import { FinalPricingPayloadModel } from '../models/finalPricing';
import { LaborPayloadModel } from '../models/labor';
import { BreakdownPayloadModel } from '../models/breakdown';
import { FinalPricingModel } from '../closeout.reducer';

@Injectable({
  providedIn: 'root'
})
export class CloseoutService {
  constructor(@Inject(PersistConfigService) public config: PersistConfig, private httpClient: HttpClient) { }

  //creates labor, expense and equipment templated/default data for enduser guide in form of sample data they can use
  initCloseData(estimateId: string): Observable<boolean> {
    return this.httpClient.get<boolean>(this.config.closeoutURI + '/estimate/' + estimateId, { responseType: 'text' as 'json' }).pipe();
  }

  duplicateCloseoutData(originalId: string, targetId: string) {
    return this.httpClient.get<boolean>(this.config.closeoutURI + '/estimate/copycloseout/' + originalId + '/' + targetId, { responseType: 'text' as 'json' }).pipe();
  }


  // getAllCloseoutItemsByEstimateId(estimateId): Observable<any> {
  //   return this.httpClient
  //     .get(this.config.closeoutURI + '/' + estimateId)
  //     .pipe(catchError(this.handleError('getAllCloseoutItemsByEstimateId', [])));
  // }

  //BEGIN LABOR
  //this handles the button text of Start or Review on the libs>closeout>labor>labor.component
  getLabor(estimateId): Observable<LaborPayloadModel> {
    return this.httpClient.get<LaborPayloadModel>(this.config.closeoutURI + '/labor/' + estimateId).pipe(
      catchError(this.handleError('get closeout labor', null)
      ));
  }

  saveLabor(labor: LaborPayloadModel): Observable<LaborPayloadModel> {
    return this.httpClient.post<LaborPayloadModel>(this.config.closeoutURI + '/labor', labor).pipe(
      catchError(this.handleError('save closeout labor', null)
      ));
  }
  //END LABOR

  //BEGIN EQUIPMENT
  getEquipment(estimateId: string): Observable<EquipmentPayloadModel> {
    return this.httpClient.get<EquipmentPayloadModel>(this.config.closeoutURI + '/equipment/' + estimateId).pipe(
      catchError(this.handleError('get closeout equipment', null)
      ));
  }

  saveEquipment(equipment: EquipmentPayloadModel): Observable<EquipmentPayloadModel> {
    return this.httpClient.post<EquipmentPayloadModel>(this.config.closeoutURI + '/equipment', equipment).pipe(
      catchError(this.handleError('save closeout equipment', null)
      ));
  }
  //END EQUIPMENT

  //BEGIN GENERAL EXPENSE
  getGeneralExpense(estimateId: string): Observable<GeneralExpensePayloadModel> {
    return this.httpClient.get<GeneralExpensePayloadModel>(this.config.closeoutURI + '/generalexpense/' + estimateId).pipe(
      catchError(this.handleError('get closeout general expense', null)
      ));
  }

  saveGeneralExpense(generalexpense: GeneralExpensePayloadModel): Observable<GeneralExpensePayloadModel> {
    return this.httpClient.post<GeneralExpensePayloadModel>(this.config.closeoutURI + '/generalexpense', generalexpense).pipe(
      catchError(this.handleError('save closeout general expense', null)
      ));
  }
  //END GENERAL EXPENSE


  //BEGIN SUBCONTRACTORS
  getSub(estimateId): Observable<ContractPayloadModel> {
    return this.httpClient.get<ContractPayloadModel>(this.config.closeoutURI + '/subcontractor/' + estimateId).pipe(
      catchError(this.handleError('get closeout sub', null)
      ));
  }

  saveSub(labor: ContractPayloadModel): Observable<ContractPayloadModel> {
    return this.httpClient.post<ContractPayloadModel>(this.config.closeoutURI + '/subcontractor', labor).pipe(
      catchError(this.handleError('save closeout sub', null)
      ));
  }
  //END SUBCONTRACTORS

  //BEGIN FINALPRICING
    getFinalPricing(estimateId, subTotalMaterialCost): Observable<FinalPricingPayloadModel> {
      const getFinalPricingPayload: FinalPricingModel = { estimateId: estimateId, materialSubTotal: subTotalMaterialCost }
      return this.httpClient.post<FinalPricingPayloadModel>(this.config.closeoutURI + '/finalpricing/subtotal', getFinalPricingPayload).pipe(
        catchError(this.handleError('get closeout final pricing', null)
        ));
    }
  
    saveFinalPricing(finalPricingPayloadModel: FinalPricingPayloadModel): Observable<FinalPricingPayloadModel> {
      return this.httpClient.post<FinalPricingPayloadModel>(this.config.closeoutURI + '/finalpricing', finalPricingPayloadModel).pipe(
        catchError(this.handleError('save closeout final pricing', null)
        ));
    }
  //END FINALPRICING

  //BEGIN BREAKDOWN
  getBreakdown(estimateId): Observable<BreakdownPayloadModel> {
    return this.httpClient.get<BreakdownPayloadModel>(this.config.closeoutURI + '/breakdown/' + estimateId).pipe(
      catchError(this.handleError('get breakdown factoring', null)
      ));
  }

  saveBreakdown(labor: BreakdownPayloadModel): Observable<BreakdownPayloadModel> {
    return this.httpClient.post<BreakdownPayloadModel>(this.config.closeoutURI + '/breakdown', labor).pipe(
      catchError(this.handleError('save breakdown factoring', null)
      ));
    }
  //END BREAKDOWN

  // getSubContractors(estimateId): Observable<SubContractors[]> {
  //   // return this.httpClient
  //   //   .get(this.config.closeoutUrl + '/subcon' + estimateId)
  //   //   .pipe(catchError(this.handleError('getLaborTotals', [])));

  //   return of(this.getMockSubContractors());
  // }

  // getFinalPricing(estimateId): Observable<FinalPricing> {
  //   // return this.httpClient
  //   //   .get(this.config.closeoutUrl + '/subcon' + estimateId)
  //   //   .pipe(catchError(this.handleError('getLaborTotals', [])));

  //   return of(this.getMockFinalPricing());
  // }

  /**
   * Handle Http operation that failed.
   * Let the app continue.
   * @param operation - name of the operation that failed
   * @param result - optional value to return as the observable result
   */
  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      // TODO: send the error to remote logging infrastructure
      console.error(error); // log to console instead

      // TODO: better job of transforming error for user consumption
      // Let the app keep running by returning an empty result.
      return of(result as T);
    };
  }

  // Putting mocks here for now, redux will call and return them directly into state,
  // should make it easier to switch out when we have real data
  // private getMockLaborTotals() {
  //   const laborTotals: LaborTotals = {
  //     id: 'mock',
  //     totalHours: 240,
  //     total: 34112,
  //     correctionFactoring: 112,
  //     performanceFactoring: 2000,
  //     laborRates: 32000,
  //     incidentalLabor: null,
  //     indirectLabor: null
  //   };
  //   return laborTotals;
  // }

  // private getMockEquipment() {
  //   const equipment: Array<Equipment> = [
  //     {
  //       id: 'mockId1',
  //       name: 'Drill ( Electric )',
  //       rentalLength: 2,
  //       rateType: 'Hourly',
  //       rentalRate: 0
  //     }
  //   ];
  //   return equipment;
  // }

  // private getMockGeneralExpenses() {
  //   const generalExpenses: Array<GeneralExpense> = [
  //     {
  //       id: 'mockGen1',
  //       name: 'Bid Bond',
  //       quantity: 10,
  //       cost: 150,
  //       total: 153
  //     },
  //     {
  //       id: 'mockGen2',
  //       name: 'Consumables',
  //       quantity: 3,
  //       cost: 200,
  //       total: 204
  //     }
  //   ];
  //   return generalExpenses;
  // }

  // private getMockSubContractors() {
  //   const subContractors: Array<SubContractors> = [
  //     {
  //       id: 'mockSub1',
  //       name: 'Painters',
  //       quotes: [
  //         {
  //           id: 'mockquote1',
  //           name: 'Joe Smith',
  //           lumpSum: 15000
  //         },
  //         {
  //           id: 'mockquote2',
  //           name: 'Jane Smith',
  //           lumpSum: 10000
  //         }
  //       ],
  //       preAdjustTotal: 620,
  //       tax: .05,
  //       markup: .02,
  //       overhead: 0
  //     }

  //   ];

  //   return subContractors;
  // }

  // private getMockFinalPricing() {
  //   const finalPricing: FinalPricing =
  //   {
  //     id: 'mockFinal1',
  //     summaries: [
  //       {
  //         id: 'sum1',
  //         name: 'Shop Labor',
  //         tax: 10,
  //         markup: 20,
  //         overhead: 60,
  //         preAdjustTotal: 70,
  //         total: 7770
  //       },
  //       {
  //         id: 'sum2',
  //         name: 'Field Labor',
  //         tax: 5,
  //         markup: 2,
  //         overhead: 87,
  //         preAdjustTotal: 2,
  //         total: 45654
  //       },
  //       {
  //         id: 'sum3',
  //         name: 'Incidental Labor',
  //         tax: 20,
  //         markup: 5,
  //         overhead: 20,
  //         preAdjustTotal: 70,
  //         total: 345754360
  //       },
  //       {
  //         id: 'sum4',
  //         name: 'Indirect Labor',
  //         tax: 50,
  //         markup: 80,
  //         overhead: 20,
  //         preAdjustTotal: 20,
  //         total: 346540
  //       },
  //       {
  //         id: 'sum5',
  //         name: 'Equipment',
  //         tax: 20,
  //         markup: 50,
  //         overhead: 60,
  //         preAdjustTotal: 20,
  //         total: 70
  //       },
  //       {
  //         id: 'sum6',
  //         name: 'Sub-contractors',
  //         tax: 70,
  //         markup: 20,
  //         overhead: 50,
  //         preAdjustTotal: 80,
  //         total: 880
  //       },
  //       {
  //         id: 'sum7',
  //         name: 'G + A',
  //         tax: 60,
  //         markup: 40,
  //         overhead: 60,
  //         preAdjustTotal: 20,
  //         total: 23540
  //       }
  //     ],
  //     totalLaborHours: 20,
  //     totalMarkup: 43.40,
  //     projectTotal: 663.50

  //   }


  //   return finalPricing;
  // }

}
