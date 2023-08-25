import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-hvac-takeoff-detail',
  templateUrl: './hvac-takeoff-detail.component.html',
  styleUrls: ['./hvac-takeoff-detail.component.scss'],
})
export class HvacTakeoffDetailComponent {
  @Input() takeoffForm: FormGroup;

  constructor() {}

  ngOnInit(): void {
  }
}
