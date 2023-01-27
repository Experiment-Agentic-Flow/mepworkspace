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
  selector: 'mep-takeoff-item-description',
  templateUrl: './takeoff-item-description.component.html',
  styleUrls: ['./takeoff-item-description.component.scss'],
})
export class TakeoffItemDescriptionComponent implements OnInit, OnDestroy {
  //@Input() takeoffForm: FormGroup;
  @Input() description: string = "";

  private unsubscribe$ = new Subject();
  //readonly formControlName = 'takeoffItem';

  constructor() {
  }

  ngOnInit(): void {
    // let itemForm = this.formBuilder.group({
    //   description: new FormControl<string>(this.description, Validators.required),
    // });

    // this.takeoffForm.addControl(this.formControlName, itemForm, { emitEvent: false });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    //this.takeoffForm.removeControl(this.formControlName);
  }
}
