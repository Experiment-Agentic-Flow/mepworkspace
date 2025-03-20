import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-hvac-takeoff-tab',
  templateUrl: './hvac-takeoff-tab.component.html',
  styleUrls: ['./hvac-takeoff-tab.component.scss'],
  standalone: false
})
export class HvacTakeoffTabComponent {
  @Input() takeoffForm: FormGroup;

  constructor() {}
}
