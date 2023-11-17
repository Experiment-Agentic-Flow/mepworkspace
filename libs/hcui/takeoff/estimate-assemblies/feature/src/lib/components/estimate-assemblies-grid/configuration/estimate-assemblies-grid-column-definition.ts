import { Injectable } from '@angular/core';
import { map, take } from 'rxjs/operators';
import { EstimateAssemblyValidationService } from '@hcworkspace/hcui/takeoff/estimate-assemblies/data-access';
import { SizeCellTemplateComponent, SizeEditCellTemplateComponent } from '@hcworkspace/takeoff/estimate/ui';
import {
  createColumnOptions,
  MEPColumnOptions,
  createRangeRule,
  createRequiredRule,
  createAsyncRule,
  createCustomRule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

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
      validationRules: [
        createRequiredRule({
          type: 'required',
          message: this.translocoService.translate('takeoffEstimateAssembliesFeature.itemDescriptionRequired'),
        }),
        createAsyncRule({
          type: 'async',
          message: this.translocoService.translate('takeoffEstimateAssembliesFeature.itemDescriptionAndSizeMustBeUnique'),
          validationCallback: this.validateItemDescriptionUnique.bind(this),
          reevaluate: false,
        }),
      ],
    });
  }

  private validateItemDescriptionUnique(event) {
    if (event.data.itemDescription === '') {
      return Promise.resolve(true);
    }

    return this.estimateAssemblyValidationService
      .estimateAssemblyExists(event.data.itemId, event.data.estimateId, event.data.itemDescription, event.data.sizeString)
      .pipe(map((result) => !result))
      .toPromise();
  }
}
