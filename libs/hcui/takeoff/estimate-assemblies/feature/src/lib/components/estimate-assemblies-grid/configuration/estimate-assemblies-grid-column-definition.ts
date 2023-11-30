import { Injectable } from '@angular/core';
import { map, take } from 'rxjs/operators';
import { EstimateAssemblyValidationService } from '@hcworkspace/hcui/takeoff/estimate-assemblies/data-access';
import {
  createColumnOptions,
  MEPColumnOptions,
  getDateFormatter,
  createRequiredRule,
  createAsyncRule,
  createCustomRule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Metadata } from '@hcworkspace/takeoff/estimate/model';

@Injectable({
  providedIn: 'root',
})
export class EstimateAssembliesGridColumnDefinition {
  constructor(
    private translocoService: TranslocoService,
    private estimateAssemblyValidationService: EstimateAssemblyValidationService
  ) {}

  get itemDescription(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'itemDescription',
      caption: this.translocoService.translate('takeoffEstimateAssembliesFeature.grid.itemDescription'),
      allowResizing: false,
      allowSorting: false,
      allowFiltering: false,
      allowEditing: true,
      allowReordering: false,      
      width: '50%',

      validationRules: [
        createRequiredRule({
          type: 'required',
          message: this.translocoService.translate('takeoffEstimateAssembliesFeature.itemDescriptionRequired'),
        }),
        createAsyncRule({
          type: 'async',
          message: this.translocoService.translate('takeoffEstimateAssembliesFeature.itemDescriptionMustBeUnique'),
          validationCallback: this.validateItemDescriptionUnique.bind(this),
          reevaluate: false,
        }),
      ],
    });
  }
  
  get createdDate(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'metaData.createdDate',
      caption: this.translocoService.translate('takeoffEstimateAssembliesFeature.grid.creationDate'),
      allowResizing: false,
      allowSorting: false,
      allowFiltering: false,
      allowEditing: false,
      allowReordering: false,      
      width: '25%',
      cssClass: 'read-only-cell',
      dataType: 'date',
      calculateDisplayValue: (rowData) => this.createdDateCalculateDisplayValue(rowData),      
      format: getDateFormatter(true, this.translocoService.getActiveLang()),
      });
  }

  get lastUpdatedDate(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'metaData.lastUpdatedDate',
      caption: this.translocoService.translate('takeoffEstimateAssembliesFeature.grid.modificationDate'),
      allowResizing: false,
      allowSorting: false,
      allowFiltering: false,
      allowEditing: false,
      allowReordering: false,      
      width: '25%',
      cssClass: 'read-only-cell',
      dataType: 'date',
      calculateDisplayValue: (rowData) => this.lastUpdatedDateCalculateDisplayValue(rowData),      
      format: getDateFormatter(true, this.translocoService.getActiveLang()),
    });
  }

  private validateItemDescriptionUnique(event) {
    if (event.data.itemDescription === '') {
      return Promise.resolve(true);
    }

    return this.estimateAssemblyValidationService
      .estimateAssemblyExists(event.data.itemId, event.data.estimateId, event.data.itemDescription)
      .pipe(map((result) => !result))
      .toPromise();
  }

  createdDateCalculateDisplayValue(lineItem: { metadata: Metadata}) {
    return lineItem.metadata.createdDate;
  }

  lastUpdatedDateCalculateDisplayValue(lineItem: { metadata: Metadata}) {
    return lineItem.metadata.lastUpdatedDate;
  }  
}
