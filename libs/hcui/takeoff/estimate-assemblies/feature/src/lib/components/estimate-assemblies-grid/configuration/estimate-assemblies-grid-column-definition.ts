import { Injectable } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EstimateAssemblyValidationService } from '@hcworkspace/hcui/takeoff/estimate-assemblies/data-access';
import {
  createAsyncRule,
  createColumnOptions,
  createRequiredRule,
  getDateFormatter,
  MEPColumnOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { map } from 'rxjs/operators';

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
      width: '35%',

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
      dataField: 'createdDate',
      caption: this.translocoService.translate('takeoffEstimateAssembliesFeature.grid.creationDate'),
      allowResizing: false,
      allowSorting: false,
      allowFiltering: false,
      allowEditing: false,
      allowReordering: false,
      width: '25%',
      cssClass: 'read-only-cell',
      dataType: 'date',
      format: getDateFormatter(true, this.translocoService.getActiveLang()),
    });
  }

  get lastUpdatedDate(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'lastUpdatedDate',
      caption: this.translocoService.translate('takeoffEstimateAssembliesFeature.grid.modificationDate'),
      allowResizing: false,
      allowSorting: false,
      allowFiltering: false,
      allowEditing: false,
      allowReordering: false,
      width: '25%',
      cssClass: 'read-only-cell',
      dataType: 'date',
      format: getDateFormatter(true, this.translocoService.getActiveLang()),
    });
  }

  get assemblyType(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'measureType',
      caption: this.translocoService.translate('takeoffEstimateAssembliesFeature.grid.assemblyType'),
      allowResizing: false,
      allowSorting: false,
      allowFiltering: false,
      allowEditing: false,
      allowReordering: false,
      width: '20%',
      cssClass: 'read-only-cell',
      customizeText: (cellInfo) => {
        const measureType = cellInfo.value;

        switch (measureType.toLowerCase()) {
          case ItemMeasureType.Count:
            return this.translocoService.translate('takeoffEstimateAssembliesFeature.assemblyType.count');
          case ItemMeasureType.Length:
            return this.translocoService.translate('takeoffEstimateAssembliesFeature.assemblyType.length');
          default:
              return measureType?.toString() || '';
        }
      },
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
}
