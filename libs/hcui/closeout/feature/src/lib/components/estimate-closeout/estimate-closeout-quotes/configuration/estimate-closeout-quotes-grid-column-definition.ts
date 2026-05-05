import { Injectable } from '@angular/core';
import { createColumnOptions, createCustomRule, createRangeRule, createRequiredRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { ContactSelectCellTemplateComponent } from '@hcworkspace/shared-platform-mep-contacts-feature'

@Injectable({
  providedIn: 'root',
})
export class EstimateCloseoutQuotesGridColumnDefinition {
  constructor(private translocoService: TranslocoService) { }

  description = createColumnOptions({
    dataField: 'description',
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.description'),
    allowSorting: false,    
    allowFiltering: false,
    allowEditing: true,
    width: '30%',
    validationRules: [
      createRequiredRule({
        message: this.translocoService.translate(`closeoutFeature.quotesGrid.validation.descriptionRequired`),
      }),
    ],
  });

  supplier = createColumnOptions({
    dataField: 'supplier', 
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.supplier'),
    allowSorting: false,
    allowFiltering: true,
    allowEditing: true,
    width: '15%',
    editCellTemplate: 'contactSelectTemplate',
    customCellTemplate: {
      templateName: 'contactSelectTemplate',
      component: ContactSelectCellTemplateComponent,
    },
  });

  cost = createColumnOptions({    
    dataField: 'cost',
    dataType: 'number',
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.cost'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    editorOptions: {
      format: '#,##0.##',
    },
    allowSorting: false,  
    allowEditing: true,
    validationRules: [
      // Custom validation to avoid validation looping
      createCustomRule({
        validationCallback: (options) => {
          const { value } = options;

          // Required Rule
          if (value === null || value === undefined) {
            options.rule.message = this.translocoService.translate('closeoutFeature.quotesGrid.validation.costRequired');
            return false;
          }

          // Negative Range Rule
          if (typeof value === 'number' && value < 0) {
            options.rule.message = this.translocoService.translate('closeoutFeature.quotesGrid.validation.costInvalid');
            return false;
          }

          return true;
        },
      }),
    ],
  });


  costAdjPercent = createColumnOptions({
    dataField: 'costAdjPercent',
    dataType: 'number',
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.costAdjPercent'),
    cellTemplate: 'precisionTwoCell',
     editorOptions: {
      format: '#,##0.##',
    },
    allowSorting: false,  
    allowEditing: true,
    validationRules: [
      createRangeRule({
        min: 0.0,
        message: this.translocoService.translate(
          'closeoutFeature.quotesGrid.validation.costAdjPercentInvalid'
        ),
      }),
    ],
  });

  costAdjAmount = createColumnOptions({
    dataField: 'costAdjAmount',
    dataType: 'number',
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.costAdjAmount'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    editorOptions: {
      format: '#,##0.##',
    },
    allowSorting: false,
    allowEditing: true,
    validationRules: [
      createRangeRule({
        min: 0.0,
        message: this.translocoService.translate(
          'closeoutFeature.quotesGrid.validation.costAdjAmountInvalid'
        ),
      }),
    ],
  });

  netCost = createColumnOptions({
    dataField: 'netCost',
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.netCost'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,  
    cssClass: 'read-only-cell',
  });

  tax = createColumnOptions({
    dataField: 'tax',
    dataType: 'number',
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.tax'),
    cellTemplate: 'precisionTwoCell',
    editorOptions: {
      format: '#,##0.##',
    },
    allowSorting: false,
    allowEditing: true,
    validationRules: [
      createRangeRule({
        min: 0.0,
        message: this.translocoService.translate(
          'closeoutFeature.quotesGrid.validation.taxInvalid'
        ),
      }),
    ],
  });

  overhead = createColumnOptions({
    dataField: 'overhead',
    dataType: 'number',
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.overhead'),
    cellTemplate: 'precisionTwoCell',
    editorOptions: {
      format: '#,##0.##',
    },
    allowSorting: false,
    allowEditing: true, 
    validationRules: [
      createRangeRule({
        min: 0.0,
        message: this.translocoService.translate(
          'closeoutFeature.quotesGrid.validation.overheadInvalid'
        ),
      }),
    ],
  });

  markup = createColumnOptions({
    dataField: 'markup',
    dataType: 'number',
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.markup'),
    cellTemplate: 'precisionTwoCell',
    editorOptions: {
      format: '#,##0.##',
    },
    allowSorting: false,
    allowEditing: true,   
    validationRules: [
      createRangeRule({
        min: 0.0,
        message: this.translocoService.translate(
          'closeoutFeature.quotesGrid.validation.markupInvalid'
        ),
      }),
    ], 
  });


  total = createColumnOptions({
    alignment: 'right',
    dataField: 'total',
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.total'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowSorting: false, 
    cssClass: 'read-only-cell',
  });

  createdDate = createColumnOptions({
    dataField: 'createdDate',
    dataType: 'date',
    caption: 'Created Date',
    visible: false,
    allowSorting: true,
    sortOrder: 'desc',
    sortIndex: 0,
    width: '0%',
  });
};
