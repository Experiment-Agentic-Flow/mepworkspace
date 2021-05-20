import { Injectable } from '@angular/core';
import { PriceLaborUnitCellTemplateComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { createColumnOptions } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs/operators';
import { StateService } from '../../../application-services/state.service';

@Injectable({
  providedIn: 'root'
})
export class CustomItemGridColumnDefinition {
  constructor(
    private translocoService: TranslocoService,
    stateService: StateService
  ) {
    stateService.featureEditCustomItems$.pipe(take(1))
      .subscribe(allowEditing => {
        this.catalogNumber.allowEditing = allowEditing;
        this.itemDescription.allowEditing = allowEditing;
        this.material.allowEditing = allowEditing;
        this.itemType.allowEditing = allowEditing;
        // Note: size editing will be handled later
        this.manufacturer.allowEditing = allowEditing;
        this.price.allowEditing = allowEditing;
        this.labor.allowEditing = allowEditing;
        this.priceLaborUnit.allowEditing = allowEditing;
      });
  }

  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('estimateTakeoff.grid.catalogueNumber'),
    allowEditing: true,
    cssClass: 'editing-class',
  });

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('estimateTakeoff.grid.itemDescription'),
    allowEditing: true,
    cssClass: 'editing-class',
  });

  material = createColumnOptions({
    dataField: 'material',
    caption: this.translocoService.translate('estimateTakeoff.grid.material'),
    allowEditing: true,
    cssClass: 'editing-class',
  });

  itemType = createColumnOptions({
    dataField: 'itemType',
    caption: this.translocoService.translate('estimateTakeoff.grid.itemType'),
    allowEditing: true,
    cssClass: 'editing-class',
  });

  size = createColumnOptions({
    dataField: 'sizeString',
    caption: this.translocoService.translate('estimateTakeoff.grid.size'),
    allowEditing: false,
    cssClass: 'read-only-cell',
  });

  manufacturer = createColumnOptions({
    dataField: 'manufacturer',
    caption: this.translocoService.translate('estimateTakeoff.grid.manufacturer'),
    allowEditing: true,
    cssClass: 'editing-class',
  });

  price = createColumnOptions({
    alignment: 'right',
    dataField: 'unitPrice',
    caption: this.translocoService.translate('estimateTakeoff.grid.price'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowEditing: true,
    cssClass: 'editing-class',
  });

  labor = createColumnOptions({
    alignment: 'right',
    dataField: 'labor',
    caption: `${this.translocoService.translate('estimateTakeoff.grid.labor')} (${this.translocoService.translate(
      'estimateTakeoff.grid.hrs'
    )})`,
    cellTemplate: 'precisionThreeCell',
    allowEditing: true,
    cssClass: 'editing-class',
  });

  priceLaborUnit = createColumnOptions({
    alignment: 'right',
    dataField: 'priceLaborUnit',
    caption: this.translocoService.translate('estimateTakeoff.grid.priceLaborUnit'),
    customCellTemplate: { templateName: 'priceLaborUnitTemplate', component: PriceLaborUnitCellTemplateComponent },
    allowEditing: true,
    cssClass: 'editing-class',
  });
}
