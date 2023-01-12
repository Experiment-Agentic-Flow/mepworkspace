import { Component, ContentChildren, Input, OnDestroy, OnInit, QueryList } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Subject } from 'rxjs';
import { distinctUntilChanged, filter, takeUntil } from 'rxjs/operators';

import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMeasureFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ContentItem } from '@hcworkspace/data-models/estimate-models';

import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
//import { HvacTakeoffComponent } from '@hcworkspace/hcui/takeoff/hvac/feature/src/lib/components/hvac-takeoff';
import { createColumnOptions, MEPTemplateDirective } from '@hcworkspace/shared/user-interface/mep-grid';


@Component({
  selector: 'mep-takeoff-item-description',
  templateUrl: './takeoff-item-description.component.html',
  styleUrls: ['./takeoff-item-description.component.scss'],
})
export class TakeoffItemDescriptionComponent {
  @Input() takeoffForm: FormGroup;
  @Input() estimateLineItem: EstimateLineItem;
  @ContentChildren(MEPTemplateDirective) mepTemplateDirectives: QueryList<MEPTemplateDirective>;

  private unsubscribe$ = new Subject();
  readonly formControlName = 'takeoffItem';

  // itemIs = createColumnOptions({
  //   dataField: 'measureType',
  //   caption: this.translocoService.translate('estimateTakeoff.grid.itemIs'),
  //   customCellTemplate: {
  //     templateName: 'measureTypeTemplate',
  //     component: MeasureTypeCellTemplateComponent,
  //   },
  // });

  // readonly ItemForm = this.formBuilder.group({
  //   measureType: ContentItem.,
  // });

  //readonly measureTypes: { displayName: string; value: ItemMeasureType }[];
  //test: HvacTakeoffComponent;
  
}
