import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { Workbook } from 'exceljs';
import { combineLatest, from, Observable, Subject } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Bom } from '../models/bom.model';
import { saveAs } from 'file-saver';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { HcuiCloseoutApi } from '@hcworkspace/hcui/closeout/api';
import { FinalPricingWorksheet } from './excel-worksheets/final-pricing/final-pricing-worksheet';
import { BomWorksheet } from './excel-worksheets/bom/bom-worksheet';
import { DrawingsWorksheet } from './excel-worksheets/drawings/drawings-worksheet';
import { filter, switchMap, take } from 'rxjs/operators';
import { CloseoutQuoteResponse } from '@hcworkspace/hcui/closeout/data-access';

type fileSaverType = { saveAs: Function };

@Injectable()
export class EstimateExportService {
  private readonly unsubscribe$ = new Subject<void>();
  fileSaver: fileSaverType = { saveAs };
  selectedDrawings: any[];

  constructor(
    private httpClient: HttpClient,
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
    private closeoutApi: HcuiCloseoutApi
  ) {}

  getExcelTemplate(): Observable<Blob> {
    return this.httpClient.get('/assets/excel_templates/EstimateExportTemplateNew.xlsx', { responseType: 'blob' });
  }

  exportEstimate(
    resource: Blob,
    estimate: Estimate,
    allDrawings: Drawing[],
    bomList: Bom[],
    quotes: CloseoutQuoteResponse[]
  ): Observable<any> {
    this.closeoutApi.loadSubcontractors(estimate.id);
    this.closeoutApi.loadEquipment(estimate.id);
    this.closeoutApi.loadGeneralExpense(estimate.id);
    return combineLatest([
      this.closeoutApi.closeoutState$,
      this.closeoutApi.loadedSub$,
      this.closeoutApi.loadedEquipment$,
      this.closeoutApi.loadedGeneralExpense$,
    ]).pipe(
      filter(
        ([_, loadedSubcontractors, loadedEquipment, loadedGeneralExpense]) =>
          loadedSubcontractors && loadedEquipment && loadedGeneralExpense
      ),
      take(1),
      switchMap(([closeoutStateReloaded]) => {
        const workbook: Workbook = new Workbook();
        const arrayBuffer = resource.arrayBuffer();
        return from(
          arrayBuffer
            .then((data) => {
              return workbook.xlsx.load(data);
            })
            .then(() => {
              new FinalPricingWorksheet(this.translocoService, this.translocoLocaleService).export(
                workbook,
                closeoutStateReloaded,
                estimate,
                quotes
              );
              new DrawingsWorksheet(this.translocoService).export(workbook, allDrawings, estimate);
              new BomWorksheet(this.translocoService).export(workbook, bomList, closeoutStateReloaded, estimate);

              return workbook.xlsx.writeBuffer();
            })
        );
      })
    );
  }

  getBomListSummary(estimateLineItemSummary: any[]): Bom[] {
    let bomList: Bom[];
    bomList = estimateLineItemSummary.map((summary) => {
      const bom: Bom = {
        itemType: summary.itemType,
        catalogNumber: summary.catalogNumber,
        itemDescription: summary.itemDescription,
        size: summary.sizeString,
        installType: summary.componentProperties?.installationType,
        material: summary.componentProperties?.material,
        color: summary.componentProperties?.color,
        finish: summary.componentProperties?.finish,
        manufacturer: summary.manufacturer,
        supplier: summary.supplier,
        quantityCount: summary.quantityCount,
        quantityLength: summary.quantityLength,
        price: summary.unitPrice,
        discountMultiplier: summary.unitPrice !== 0 ? summary.discountMultiplier : null,
        netPrice: summary.netPrice,
        priceQuantity: summary.priceQuantity,
        laborQuantity: summary.laborQuantity,
        labor: summary.labor,
        totalPrice: summary.priceTotal,
        totalLabor: summary.laborTotal,
      };
      return bom;
    });
    return bomList;
  }

  downloadEstimateReport(data: ArrayBuffer, type: string, projectName: string, estimateName: string) {
    const blob = new Blob([data], { type: type });
    var fileName;
    fileName = projectName + ' - ' + estimateName;
    fileName = fileName.replace(/([^a-z0-9\- _.])/gi, '_'); // Only allow characters valid across operating systems, replace illegal chars with _

    this.fileSaver.saveAs(blob, fileName);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
