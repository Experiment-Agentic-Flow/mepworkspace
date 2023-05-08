import { Component, Input, OnInit } from '@angular/core';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { FormGroup } from '@angular/forms';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-custom-items-takeoff-panel',
  templateUrl: './custom-items-takeoff-panel.component.html',
  styleUrls: ['./custom-items-takeoff-panel.component.scss'],
})
export class CustomItemsTakeoffPanelComponent implements OnInit {
  @Input() customItemsTakeoffForm: FormGroup;
  isCountDisabled$: Observable<boolean>;
  isLengthDisabled$: Observable<boolean>;

  constructor(private customItemsTakeoffFacade: CustomItemsTakeoffFacade) {}

  ngOnInit() {
    this.isCountDisabled$ = this.customItemsTakeoffFacade.measureType$.pipe(
      map((measureType) => measureType === ItemMeasureType.Length)
    );

    this.isLengthDisabled$ = this.customItemsTakeoffFacade.measureType$.pipe(
      map((measureType) => measureType === ItemMeasureType.Count)
    );
  }
}
