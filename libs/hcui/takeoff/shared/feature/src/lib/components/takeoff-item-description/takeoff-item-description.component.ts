import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Subject } from 'rxjs';
import { distinctUntilChanged, filter, takeUntil } from 'rxjs/operators';

import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMeasureFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';

import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Component({
  selector: 'mep-takeoff-item-description',
  templateUrl: './takeoff-item-description.component.html',
  styleUrls: ['./takeoff-item-description.component.scss'],
})
export class TakeoffItemDescriptionComponent {
  @Input() takeoffForm: FormGroup;

  estimateLineItem: EstimateLineItem;
  
}
