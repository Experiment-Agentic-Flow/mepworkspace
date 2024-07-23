import { Inject, Injectable } from '@angular/core';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';
import { MEPColumnOptions, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { LaborCustomDataField } from '../../utils/labor-custom-data-field';

@Injectable({ providedIn: 'root' })
export class ColumnFactory {
  private translationScope: ProviderScope | undefined;
  static newColumns = [
    createColumnOptions({
      dataField: 'itemProps.catalogNumber',
      caption: 'catalogNumber',
      allowSearch: true,
    }),
    createColumnOptions({
      dataField: 'description',
      caption: 'description',
      allowSearch: true,
    }),
    createColumnOptions({
      dataField: 'itemProps.size',
      caption: 'size',
      allowSearch: true,
    }),
    createColumnOptions({
      dataField: 'itemProps.material',
      caption: 'material',
      allowFiltering: true,
      allowSearch: true,
    }),
    createColumnOptions({
      dataField: 'itemProps.itemType',
      caption: 'itemType',
      allowFiltering: true,
      allowSearch: true,
    }),
    createColumnOptions({
      dataField: 'itemProps.manufacturer',
      caption: 'manufacturer',
      allowFiltering: true,
      allowSearch: true,
    }),
    createColumnOptions({
      dataField: 'itemProps.unitPrice',
      caption: 'price',
      cellTemplate: 'precisionTwoCell',
      alignment: 'right',
    }),
    createColumnOptions({
      dataField: LaborCustomDataField.laborHours,
      caption: 'labor',
      alignment: 'right',
      cellTemplate: 'precisionThreeCell',
      visible: false,
    }),
    createColumnOptions({
      dataField: LaborCustomDataField.labor2Hours,
      caption: 'labor',
      alignment: 'right',
      cellTemplate: 'precisionThreeCell',
      visible: false,
    }),
    createColumnOptions({
      dataField: LaborCustomDataField.labor3Hours,
      caption: 'labor',
      alignment: 'right',
      cellTemplate: 'precisionThreeCell',
      visible: false,
    }),
    createColumnOptions({
      dataField: LaborCustomDataField.necaLaborNormal,
      caption: 'labor',
      alignment: 'right',
      cellTemplate: 'precisionThreeCell',
      visible: false,
    }),
    createColumnOptions({
      dataField: LaborCustomDataField.necaLaborDifficult,
      caption: 'labor',
      alignment: 'right',
      cellTemplate: 'precisionThreeCell',
      visible: false,
    }),
    createColumnOptions({
      dataField: LaborCustomDataField.necaLaborVeryDifficult,
      caption: 'labor',
      alignment: 'right',
      cellTemplate: 'precisionThreeCell',
      visible: false,
    }),
    createColumnOptions({
      dataField: 'itemProps.priceQuantity',
      caption: 'priceQuantity',
    }),
    createColumnOptions({
      dataField: 'itemProps.laborQuantity',
      caption: 'laborQuantity'
    }),
  ];

 //TODO HON-27772 - After the FF is removed move this list will be deleted   
  static columns = [
    createColumnOptions({
      dataField: 'itemProps.catalogNumber',
      caption: 'catalogNumber',
      allowSearch: true,
    }),
    createColumnOptions({
      dataField: 'description',
      caption: 'description',
      allowSearch: true,
    }),
    createColumnOptions({
      dataField: 'itemProps.size',
      caption: 'size',
      allowSearch: true,
    }),
    createColumnOptions({
      dataField: 'itemProps.material',
      caption: 'material',
      allowFiltering: true,
      allowSearch: true,
    }),
    createColumnOptions({
      dataField: 'itemProps.itemType',
      caption: 'itemType',
      allowFiltering: true,
      allowSearch: true,
    }),
    createColumnOptions({
      dataField: 'itemProps.manufacturer',
      caption: 'manufacturer',
      allowFiltering: true,
      allowSearch: true,
    }),
    createColumnOptions({
      dataField: 'itemProps.unitPrice',
      caption: 'price',
      cellTemplate: 'precisionTwoCell',
      alignment: 'right',
    }),
    createColumnOptions({
      dataField: LaborCustomDataField.laborHours,
      caption: 'labor',
      alignment: 'right',
      cellTemplate: 'precisionThreeCell'
    }),
    createColumnOptions({
      dataField: 'itemProps.priceQuantity',
      caption: 'priceQuantity',
    }),
    createColumnOptions({
      dataField: 'itemProps.laborQuantity',
      caption: 'laborQuantity'
    }),
  ];

  constructor(
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getNewColumns(labor: string): Observable<Array<MEPColumnOptions>> {
    let laborColumn = this.getLaborColumn(labor);
    let providerColumns = [];

    console.log("Labor ");
    console.log(laborColumn);
    if (laborColumn !== '') {
      providerColumns = ColumnFactory.newColumns.map(column => {

        if (column.dataField === laborColumn) {
          return { ...column, visible: true };
        }
        return column;
      });
    } else {
      providerColumns = ColumnFactory.newColumns.map(column => {
        if (column.dataField === 'itemProps.laborHours') {
          return { ...column, visible: true, dataField: '' };
        }
        return column;
      });
    }

    const translatedColumns = providerColumns.map((column) => {
      return this.translocoService.selectTranslate(`columns.${column.caption}`, {}, this.translationScope).pipe(
        map((translatedCaption) => ({ ...column, caption: translatedCaption } as MEPColumnOptions)),
        take(1)
      );
    });

    return forkJoin(translatedColumns);
  }

  //TODO HON-27772 - After the FF is removed move this method will be deleted   
  getColumns(): Observable<Array<MEPColumnOptions>> {
    const providerColumns = ColumnFactory.columns;

    const translatedColumns = providerColumns.map((column) => {
      return this.translocoService.selectTranslate(`columns.${column.caption}`, {}, this.translationScope).pipe(
        map((translatedCaption) => ({ ...column, caption: translatedCaption } as MEPColumnOptions)),
        take(1)
      );
    });

    return forkJoin(translatedColumns);
  }

  private getLaborColumn(labor: string): string {
    switch (labor) {
      case LaborUnits.Labor3:
        return LaborCustomDataField.labor3Hours;
      case LaborUnits.Labor2:
        return LaborCustomDataField.labor2Hours;
      case LaborUnits.TrimbleLabor:
        return LaborCustomDataField.laborHours;
      case LaborUnits.NECANormal:
        return LaborCustomDataField.necaLaborNormal;
      case LaborUnits.NECADifficult:
        return LaborCustomDataField.necaLaborDifficult;
      case LaborUnits.NECAVeryDifficult:
        return LaborCustomDataField.necaLaborVeryDifficult;
      default:
        return '';
    }
  }
}
