import { Component, Input, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-hvac-takeoff-tab',
  templateUrl: './hvac-takeoff-tab.component.html',
  styleUrls: ['./hvac-takeoff-tab.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HvacTakeoffTabComponent {
  @Input() takeoffForm: FormGroup;

  constructor() {}
}
