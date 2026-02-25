import { inject, Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Injectable()
export class BidBreakdownViewGridColumnDefinition {
  private readonly translocoService = inject(TranslocoService);

  getColumns(): MEPColumnOptions[] {
    return [
      this.getDescriptionColumn(),
      this.getTotalColumn(),
      this.getTotalPerQtyColumn(),
      this.getQuantityColumn(),
      this.getTotalMaterialAndLaborColumn(),
      this.getMaterialColumn(),
      this.getTotalLaborHrsColumn(),
      this.getTotalLaborColumn(),
      this.getLaborColumn(),
      this.getLaborHrsColumn(),
      this.getLaborFactColumn(),
      this.getLaborFactHrsColumn(),
      this.getIndLaborColumn(),
      this.getIndLaborHrsColumn(),
      this.getEquipmentColumn(),
      this.getGenExpColumn(),
      this.getSubcontractorsColumn(),
      this.getQuotesColumn(),
      this.getAdjustmentsColumn(),
      this.getOverheadColumn(),
      this.getMarkupColumn(),
      this.getMaterialPerQtyColumn(),
      this.getTotalLaborPerQtyColumn(),
      this.getTotalMaterialAndLaborPerQtyColumn(),
      this.getEquipmentPerQtyColumn(),
      this.getGenExpPerQtyColumn(),
      this.getSubcontractorsPerQtyColumn(),
      this.getQuotesPerQtyColumn(),
      this.getOverheadPerQtyColumn(),
      this.getMarkupPerQtyColumn(),
      this.getAdjustmentsPerQtyColumn(),
    ];
  }

  private getDescriptionColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'description',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.description'),
      dataType: 'string',
      allowSorting: true,
      sortOrder: 'asc',
      alignment: 'left',
    });
  }

  private getTotalColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'total',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.total'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getTotalPerQtyColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'totalPerQty',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.totalQty'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getQuantityColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'quantity',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.quantity'),
      dataType: 'number',
      allowSorting: true,
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getTotalMaterialAndLaborColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'totalMaterialAndLabor',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.totalMaterialLabor'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getMaterialColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'material',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.material'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getTotalLaborHrsColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'totalLaborHrs',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.totalLaborHrs'),
      dataType: 'number',
      allowSorting: true,
      alignment: 'right',
      cellTemplate: 'precisionThreeCell',
    });
  }

  private getTotalLaborColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'totalLabor',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.totalLabor'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getLaborColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'labor',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.labor'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getLaborHrsColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'laborHrs',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.laborHrs'),
      dataType: 'number',
      allowSorting: true,
      alignment: 'right',
      cellTemplate: 'precisionThreeCell',
    });
  }

  private getLaborFactColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'laborFact',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.laborFact'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getLaborFactHrsColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'laborFactHrs',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.laborFactHrs'),
      dataType: 'number',
      allowSorting: true,
      alignment: 'right',
      cellTemplate: 'precisionThreeCell',
    });
  }

  private getIndLaborColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'indLabor',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.indLabor'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getIndLaborHrsColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'indLaborHrs',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.indLaborHrs'),
      dataType: 'number',
      allowSorting: true,
      alignment: 'right',
      cellTemplate: 'precisionThreeCell',
    });
  }

  private getEquipmentColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'equipment',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.equipment'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getGenExpColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'genExp',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.genExp'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getSubcontractorsColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'subcontractors',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.subContractors'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getQuotesColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'quotes',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.quotes'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getAdjustmentsColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'adjustments',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.adjustments'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getOverheadColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'overhead',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.overhead'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getMarkupColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'markup',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.markup'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getMaterialPerQtyColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'materialPerQty',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.materialQty'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getTotalLaborPerQtyColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'totalLaborPerQty',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.totalLaborQty'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getTotalMaterialAndLaborPerQtyColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'totalMaterialAndLaborPerQty',
      caption: this.translocoService.translate(
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.totalMaterialLaborQty'
      ),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getEquipmentPerQtyColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'equipmentPerQty',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.equipmentQty'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getGenExpPerQtyColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'genExpPerQty',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.genExpQty'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getSubcontractorsPerQtyColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'subcontractorsPerQty',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.subContractorsQty'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getQuotesPerQtyColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'quotesPerQty',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.quotesQty'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getOverheadPerQtyColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'overheadPerQty',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.overheadQty'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getMarkupPerQtyColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'markupPerQty',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.markupQty'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getAdjustmentsPerQtyColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'adjustmentsPerQty',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.columns.adjustmentsQty'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }
}
