import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Workbook } from 'exceljs';
import { combineLatest, from, Observable, Subject } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Bom } from '../models/bom.model';
import { saveAs } from 'file-saver';
import { CloseoutState } from '@hcworkspace/hcui/closeout/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { StateService } from '../aplication-services/state.service';
import { FinalPricingWorksheet } from './excel-worksheets/final-pricing/final-pricing-worksheet';
import { BomWorksheet } from './excel-worksheets/bom/bom-worksheet';
import { DrawingsWorksheet } from './excel-worksheets/drawings/drawings-worksheet';
import { filter, switchMap, take, takeUntil } from 'rxjs/operators';
import {OldEstimateExportService } from './old-estimate-export.service';

type fileSaverType = { saveAs: Function };

@Injectable()
export class EstimateExportService {

  private readonly unsubscribe$ = new Subject<void>();
  fileSaver: fileSaverType = { saveAs };
  selectedDrawings: any[];
  private improveFinalPricing = false;

  constructor(
    private httpClient: HttpClient,
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
    private stateService: StateService,
    private oldEstimateExportService: OldEstimateExportService
  ) {
    this.stateService.featureImproveFinalPricing$.pipe(takeUntil(this.unsubscribe$))
    .subscribe(featureImproveFinalPricing => {
      this.improveFinalPricing = featureImproveFinalPricing
    });
   }
 
  getExcelTemplate(): Observable<Blob> {
    if (!this.improveFinalPricing){
      return this.httpClient.get('/assets/excel_templates/EstimateExportTemplate.xlsx', { responseType: 'blob' });
    }
    else{
      return this.httpClient.get('/assets/excel_templates/EstimateExportTemplateNew.xlsx', { responseType: 'blob' });
    }
  }

  exportEstimate(
    resource: Blob,
    closeoutState: CloseoutState,
    estimate: Estimate,
    allDrawings: Drawing[],
    bomList: Bom[]
  ): Observable<any> {
    if (!this.improveFinalPricing){
      return this.oldEstimateExportService.exportEstimate(resource, closeoutState, estimate, allDrawings, bomList);
    }
    else{
      this.stateService.loadSubcontractors();
      this.stateService.loadEquipment();
      this.stateService.loadGeneralExpense();
      return combineLatest([this.stateService.closeoutState$, this.stateService.loadedSub$, this.stateService.loadedEquipment$, this.stateService.loadedGeneralExpense$])
      .pipe(
        filter(([closeoutStateReloaded, loadedSubcontractors,loadedEquipment, loadedGeneralExpense ]) => loadedSubcontractors && loadedEquipment && loadedGeneralExpense),
        take(1),
        switchMap(([closeoutStateReloaded]) => {
        const workbook: Workbook = new Workbook();
        const arrayBuffer = new Response(resource).arrayBuffer();
        return from(
          arrayBuffer
            .then((data) => workbook.xlsx.load(data))
            .then(() => {
              new FinalPricingWorksheet(this.translocoService, this.translocoLocaleService).export(workbook, closeoutStateReloaded, estimate);
              new DrawingsWorksheet(this.translocoService).export(workbook, allDrawings, estimate);
              new BomWorksheet(this.translocoService, this.translocoLocaleService).export(workbook, bomList, closeoutStateReloaded, estimate);
              
              return workbook.xlsx.writeBuffer();
            })
        );
      }))
    }
  }

  getBomListSummary(estimateLineItems: EstimateLineItem[]): Bom[] {
    let bomList: Bom[];
    bomList = estimateLineItems.map((estimateLineItem) => {
      const bom: Bom = {
        itemType: estimateLineItem.itemType,
        catalogNumber: estimateLineItem.catalogNumber,
        itemDescription: estimateLineItem.itemDescription,
        size: estimateLineItem.sizeString,
        manufacturer: estimateLineItem.manufacturer,
        supplier: estimateLineItem.supplier,
        quantity: estimateLineItem.quantity,
        price: estimateLineItem.unitPrice,
        discountMultiplier: estimateLineItem.unitPrice !== 0 ? estimateLineItem.discountMultiplier : null,
        netPrice: estimateLineItem.netPrice,
        priceQuantity: estimateLineItem.priceQuantity,
        laborQuantity: estimateLineItem.laborQuantity,
        labor: estimateLineItem.labor,
        totalPrice: estimateLineItem.priceTotal,
        totalLabor: estimateLineItem.laborTotal,
      };
      return bom;
    });
    return bomList;
  }

  downloadEstimateReport(data: ArrayBuffer, type: string, projectName: string, estimateName: string) {
    const blob = new Blob([data], { type: type });
    var fileName;
    if(this.improveFinalPricing){
      fileName = projectName + ' - ' + estimateName;
      fileName = fileName.replace(/([^a-z0-9\- _.])/gi, '_'); // Only allow characters valid across operating systems, replace illegal chars with _
    }
    else {
      fileName = this.translocoService.translate('estimateExport.finalPricing.estimateExport');
    }
    this.fileSaver.saveAs(blob, fileName);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

}
