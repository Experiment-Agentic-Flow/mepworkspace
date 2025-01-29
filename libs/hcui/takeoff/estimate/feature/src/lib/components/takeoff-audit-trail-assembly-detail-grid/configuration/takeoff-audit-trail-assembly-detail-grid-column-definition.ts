import { Injectable, OnDestroy } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { DiscountMultiplierCellTemplateComponent } from '@hcworkspace/takeoff/estimate/ui';
import {
  createColumnOptions,
  createCustomRule,
  createRangeRule,
  MEPColumnOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { filter, takeUntil, takeWhile } from 'rxjs/operators';
import { StateService } from '../../../application-services/state.service';
import {
  WbsAuditTrailExtendedCellTemplateComponent,
  WbsExtendedEditCellTemplateComponent,
} from '@hcworkspace/hcui/wbs/feature';
import { Subject } from 'rxjs';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SourceCellTemplateComponent } from '../../templates/source-cell-template/source-cell-template.component';
import { CountLengthCellTemplateComponent } from '../../templates/count-length-cell-template/count-length-cell-template.component';
import { CountLengthEditCellTemplateComponent } from '../../templates/count-length-edit-cell-template/count-length-edit-cell-template.component';
import { Origin } from '@hcworkspace/takeoff/estimate/model';

@Injectable()
export class TakeoffAuditTrailAssemblyDetailGridColumnDefinition implements OnDestroy {
  isAlive = true;
  workBreakdownExtendedColumns: MEPColumnOptions[] = [];

  private readonly unsubscribe$ = new Subject<void>();

  drawings: Drawing[];
  selectedEstimatePhysicalDrawings: PhysicalDrawing[];

  constructor(private translocoService: TranslocoService, private stateService: StateService) {
  }

  
  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.catalogueNumber'),
    allowSorting: false,
    allowFiltering: false,
  });

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.itemDescription'),
    width: 300,
    allowSorting: false,
    allowFiltering: false,
  });

  size = createColumnOptions({
    dataField: 'sizeString',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.size'),
    allowSorting: false,
    allowFiltering: false,
  });

  installationType = createColumnOptions({
    dataField: 'componentProperties.installationType',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.installationType'),
    allowSorting: false,
    allowFiltering: false,
  });

  manufacturer = createColumnOptions({
    dataField: 'manufacturer',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.manufacturer'),
    allowSorting: false,
    allowFiltering: false,
  });

  material = createColumnOptions({
    dataField: 'componentProperties.material',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.material'),
    allowSorting: false,
    allowFiltering: false,
  });

  color = createColumnOptions({
    dataField: 'componentProperties.color',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.color'),
    allowSorting: false,
    allowFiltering: false,
  });

  finish = createColumnOptions({
    dataField: 'componentProperties.finish',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.finish'),
    allowSorting: false,
    allowFiltering: false,
  });

 

  length = createColumnOptions({
    alignment: 'right',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.length'),
    dataField: 'length',
    name: 'length',
    width: 95,
    customCellTemplate: {
      templateName: 'countLengthTemplate',
      component: CountLengthCellTemplateComponent,
    },
    allowSorting: false,
    allowFiltering: false,   
  });

  count = createColumnOptions({
    alignment: 'right',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.count'),
    dataField: 'count',
    name: 'count',
    width: 95,
    customCellTemplate: {
      templateName: 'countLengthTemplate',
      component: CountLengthCellTemplateComponent,
    },   
    allowSorting: false,
    allowFiltering: false,     
  });

  source = createColumnOptions({
    dataField: 'catalog',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.source'),
    customCellTemplate: {
      templateName: 'sourceTemplate',
      component: SourceCellTemplateComponent,
    },
    allowSorting: false,
    allowFiltering: false,   
  });
 
  ngOnDestroy(): void {
    this.isAlive = false;
    this.unsubscribe$.next();
  }
 
}
