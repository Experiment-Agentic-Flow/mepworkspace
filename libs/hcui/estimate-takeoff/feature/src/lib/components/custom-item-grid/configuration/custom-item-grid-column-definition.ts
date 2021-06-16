import { Injectable } from '@angular/core';
import { PriceLaborUnitCellTemplateComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs/operators';
import { StateService } from '../../../application-services/state.service';
import { SizeEditCellTemplateComponent } from '../../../../../../ui/src/lib/components/templates/size-edit-cell-template/size-edit-cell-template.component';
import { SizeCellTemplateComponent } from '../../../../../../ui/src/lib/components/templates/size-cell-template/size-cell-template.component';

@Injectable({
  providedIn: 'root',
})
export class CustomItemGridColumnDefinition {
  private allowEditing = false;
  constructor(private translocoService: TranslocoService, private stateService: StateService) {
    this.stateService.isEditCustomItemsEnabled$.pipe(take(1)).subscribe((allowEditing) => {
      this.allowEditing = allowEditing;
    });
  }

  get catalogNumber(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'catalogNumber',
      caption: this.translocoService.translate('estimateTakeoff.grid.catalogueNumber'),
      allowEditing: this.allowEditing,
    });
  }

  get itemDescription(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'itemDescription',
      caption: this.translocoService.translate('estimateTakeoff.grid.itemDescription'),
      allowEditing: this.allowEditing,
    });
  }

  get material(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'material',
      caption: this.translocoService.translate('estimateTakeoff.grid.material'),
      allowEditing: this.allowEditing,
    });
  }

  get itemType(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'itemType',
      caption: this.translocoService.translate('estimateTakeoff.grid.itemType'),
      allowEditing: this.allowEditing,
    });
  }

  get size(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'sizes',
      caption: this.translocoService.translate('estimateTakeoff.grid.size'),
      allowEditing: this.allowEditing,
      minWidth:170,
      customCellTemplate: {
        templateName: 'sizeCellTemplate',
        component: SizeCellTemplateComponent,
      },
      customEditCellTemplate: {
        templateName: 'sizeEditCellTemplate',
        component: SizeEditCellTemplateComponent,
      },
    });
  }

  get manufacturer(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'manufacturer',
      caption: this.translocoService.translate('estimateTakeoff.grid.manufacturer'),
      allowEditing: this.allowEditing,
    });
  }

  get price(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'unitPrice',
      caption: this.translocoService.translate('estimateTakeoff.grid.price'),
      headerCellTemplate: 'currencyHeaderCell',
      cellTemplate: 'precisionTwoCell',
      allowEditing: this.allowEditing,
    });
  }

  get labor(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'labor',
      caption: `${this.translocoService.translate('estimateTakeoff.grid.labor')} (${this.translocoService.translate(
        'estimateTakeoff.grid.hrs'
      )})`,
      cellTemplate: 'precisionThreeCell',
      allowEditing: this.allowEditing,
    });
  }

  get priceLaborUnit(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'priceLaborUnit',
      caption: this.translocoService.translate('estimateTakeoff.grid.priceLaborUnit'),
      customCellTemplate: { templateName: 'priceLaborUnitTemplate', component: PriceLaborUnitCellTemplateComponent },
      allowEditing: this.allowEditing,
    });
  }
}
