import { Component, ContentChildren, Input, OnDestroy, OnInit, QueryList } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { distinctUntilChanged, filter, takeUntil } from 'rxjs/operators';

import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMeasureFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ContentItem } from '@hcworkspace/data-models/estimate-models';

import { createColumnOptions, MEPTemplateDirective } from '@hcworkspace/shared/user-interface/mep-grid';
import { Takeoff } from '@hcworkspace/hcui/takeoff/shared/model';
//import { EstimateLineItem } from 'libs/hcui/takeoff/shared/model/src/lib/models/estimate-line-item';


@Component({
  selector: 'mep-item-description',
  templateUrl: './item-description.component.html',
  styleUrls: ['./item-description.component.scss'],
})
export class ItemDescriptionComponent implements OnInit, OnDestroy {
  @Input() description: string = "";

  private unsubscribe$ = new Subject();

  constructor() {
  }

  ngOnInit(): void {
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
