import { inject, Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { TranslocoService } from '@jsverse/transloco';

@Injectable()
export class BidBreakdownGridColumnDefinition {
  private readonly translocoService = inject(TranslocoService);

  /** Non-breaking spaces prepended to the description for each hierarchy level (4 per level). */
  private static readonly DESCRIPTION_INDENT_UNIT = '\u00A0\u00A0\u00A0\u00A0';

  getColumns(level = 0): MEPColumnOptions[] {
    return [
      this.getDescriptionColumn(level),
      this.getTotalColumn(),
      this.getTotalPerQtyColumn(),
      this.getQuantityColumn(),
      this.getMaterialColumn(),
      this.getTotalLaborHrsColumn(),
      this.getTotalLaborCostColumn(),
      this.getLaborColumn(),
      this.getLaborHrsColumn(),
      this.getLaborFactCostColumn(),
      this.getLaborFactHrsColumn(),
      this.getIndLaborCostColumn(),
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
      this.getEquipmentPerQtyColumn(),
      this.getGenExpPerQtyColumn(),
      this.getSubcontractorsPerQtyColumn(),
      this.getQuotesPerQtyColumn(),
      this.getOverheadPerQtyColumn(),
      this.getMarkupPerQtyColumn(),
      this.getAdjustmentsPerQtyColumn(),
      this.getLaborFactPerQtyColumn(),
    ];
  }

  private getDescriptionColumn(level: number): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'description',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.description'),
      dataType: 'string',
      allowSorting: true,
      sortOrder: 'asc',
      alignment: 'left',
      allowReordering: false,
      allowHiding: false,
      // Indent the displayed description by the row's hierarchy level (4 spaces per level).
      // Sorting/filtering continue to use the raw description value.
      calculateDisplayValue: (rowData: BidBreakdownView) =>
        BidBreakdownGridColumnDefinition.DESCRIPTION_INDENT_UNIT.repeat(level) + (rowData.description ?? ''),
      sortingMethod: (value1, value2) => this.descriptionSorter(value1, value2),
    });
  }

  private descriptionSorter(value1: string, value2: string): number {
    // Handling null values
    if (!value1 && value2) {
      return -1;
    }
    if (!value1 && !value2) {
      return 0;
    }
    if (value1 && !value2) {
      return 1;
    }

    // Compare alphanumeric strings
    return value1.toString().localeCompare(value2.toString(), undefined, { numeric: true, sensitivity: 'base' });
  }

  private getTotalColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'totalCost',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.total'),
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
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.totalQty'),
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
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.quantity'),
      dataType: 'number',
      allowSorting: true,
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getMaterialColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'materialCost',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.material'),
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
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.totalLaborHrs'),
      dataType: 'number',
      allowSorting: true,
      alignment: 'right',
      cellTemplate: 'precisionThreeCell',
    });
  }

  private getTotalLaborCostColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'totalLaborCost',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.totalLabor'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getLaborColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'laborCost',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.labor'),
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
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.laborHrs'),
      dataType: 'number',
      allowSorting: true,
      alignment: 'right',
      cellTemplate: 'precisionThreeCell',
    });
  }

  private getLaborFactCostColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'laborFactCost',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.laborFact'),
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
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.laborFactHrs'),
      dataType: 'number',
      allowSorting: true,
      alignment: 'right',
      cellTemplate: 'precisionThreeCell',
    });
  }

  private getIndLaborCostColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'indLaborCost',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.indLabor'),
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
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.indLaborHrs'),
      dataType: 'number',
      allowSorting: true,
      alignment: 'right',
      cellTemplate: 'precisionThreeCell',
    });
  }

  private getEquipmentColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'equipmentCost',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.equipment'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getGenExpColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'generalExpensesCost',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.genExp'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getSubcontractorsColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'subContractorsCost',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.subContractors'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getQuotesColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'quotesCost',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.quotes'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getAdjustmentsColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'adjustmentsCost',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.adjustments'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getOverheadColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'overheadCost',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.overhead'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getMarkupColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'markupCost',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.markup'),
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
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.materialQty'),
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
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.totalLaborQty'),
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
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.equipmentQty'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getGenExpPerQtyColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'generalExpensesPerQty',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.genExpQty'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getSubcontractorsPerQtyColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'subContractorsPerQty',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.subContractorsQty'),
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
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.quotesQty'),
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
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.overheadQty'),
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
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.markupQty'),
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
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.adjustmentsQty'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }

  private getLaborFactPerQtyColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'laborFactPerQty',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.columns.laborFactPerQty'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
    });
  }
}
