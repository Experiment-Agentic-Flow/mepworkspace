import { computed, Injectable } from '@angular/core';
import { createColumnOptions, createRangeRule, createRequiredRule, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { ContactSelectCellTemplateComponent } from '@hcworkspace/shared-platform-mep-contacts-feature'
import { ContactsApi } from '@hcworkspace/shared-platform-mep-contacts-api';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class EstimateCloseoutQuotesGridColumnDefinition {
  constructor(
    private translocoService: TranslocoService,
    private contactsApi: ContactsApi,
  ) {
    // this.contactsApi.loadContacts();
  }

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

  // supplier = createColumnOptions({
  //   dataField: 'supplier', 
  //   calculateDisplayValue: this.supplierCalculateDisplayValue.bind(this),
  //   caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.supplier'),
  //   allowSorting: true,
  //   allowFiltering: true,
  //   allowEditing: true,
  //   width: '15%',
  //   lookup: {
  //     // Use a function that returns the current value of the suppliers signal
  //     // dataSource: () => this.contactsApi.contacts(),
  //     dataSource: computed(() => {
  //       const contacts = this.contactsApi.contacts();
  //       return contacts ? this.getFilterSuppliers(contacts) : [];
  //     }),
  //     valueExpr: 'id',
  //     displayExpr: function (contact) {
  //       return contact && contact.company ? contact.company : contact.lastName;
  //       // return contact && contact.company ? `${contact.company} ${contact.firstName} ${contact.lastName}` : '';
  //     },
  //   },
  // });

  supplier = createColumnOptions({
    dataField: 'supplier', 
    // calculateDisplayValue: this.supplierCalculateDisplayValue.bind(this),
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.supplier'),
    allowSorting: true,
    allowFiltering: true,
    allowEditing: true,
    width: '15%',
    customCellTemplate: {
      templateName: 'sourceTemplate',
      component: ContactSelectCellTemplateComponent,
    },
    // customizeText: (cellInfo) => {
    //   // Handle different formats of cell value (string ID, custom object, etc.)
    //   if (!cellInfo.value) return '';
      
    //   // If it's our custom object with a toString method, use that
    //   if (typeof cellInfo.value === 'object' && cellInfo.value.toString !== Object.prototype.toString) {
    //     try {
    //       const displayValue = cellInfo.value.toString();
    //       if (displayValue !== '[object Object]') {
    //         return displayValue;
    //       }
    //     } catch (e) {
    //       console.warn('Error calling toString on cellInfo.value', e);
    //     }
    //   }
      
      // // If it's our custom object with a supplierName property, use that
      // if (typeof cellInfo.value === 'object' && cellInfo.value.supplierName) {
      //   return cellInfo.value.supplierName;
      // }
      
      // // If it's a string ID, use getContactFormattedName
      // const contactId = typeof cellInfo.value === 'string' ? 
      //   cellInfo.value : 
      //   (cellInfo.value && typeof cellInfo.value === 'object' ? 
      //     (cellInfo.value.contactId || cellInfo.value.value || cellInfo.value.id) : 
      //     null);
          
      // if (contactId) {
      //   return this.getContactFormattedName(contactId);
      // }
      
    //   return '';
    // }
  });

  cost = createColumnOptions({    
    dataField: 'cost',
    dataType: 'number',
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.cost'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,  
    allowEditing: true,
    validationRules: [
      createRequiredRule({
        message: this.translocoService.translate(`closeoutFeature.quotesGrid.validation.costRequired`),
      }),
      createRangeRule({
        min: 0.0,
        message: this.translocoService.translate(
          'closeoutFeature.quotesGrid.validation.costInvalid'
        ),
      }),
    ],
  });


  costAdjPercent = createColumnOptions({
    dataField: 'costAdjPercent',
    dataType: 'number',
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.costAdjPercent'),
    cellTemplate: 'precisionTwoCell',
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

  // supplierCalculateDisplayValue(lineItem) {
  //   if (!lineItem || !lineItem.supplier) return '';
    
  //   // const contacts = this.suppliers();
  //   const contacts = this.contactsApi.contacts();
  //   // Make sure we have contacts loaded
  //   if (!contacts || contacts.length === 0) {
  //     // This will be updated reactively once contacts are loaded
  //     return '';
  //   }
    
  //   const contact: Contact = contacts.find((contact) => contact.id === lineItem.supplier);
  //   return contact && contact.company ? `${contact.company} ${contact.firstName} ${contact.lastName}` : '';
  // }
}
