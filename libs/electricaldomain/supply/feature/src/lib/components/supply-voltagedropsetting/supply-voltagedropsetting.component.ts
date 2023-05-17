import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { SupplyEntity } from '@hcworkspace/electricaldomain/supply/data-access';

@Component({
  selector: 'mep-supply-voltagedropsetting',
  templateUrl: './supply-voltagedropsetting.component.html',
  styleUrls: ['./supply-voltagedropsetting.component.scss', '../supply/supply.component.scss'],
})
export class SupplyVoltagedropsettingComponent implements OnInit {
  constructor(private readonly store: Store<SupplyEntity>) {
  }

  @Input() phaseConductorSizingMode: PhaseConductorSizingMode | undefined

  @Input() phaseConductorSizingModeOptions: SelectionOptions<PhaseConductorSizingMode> | undefined;
  
  ngOnInit(): void {}
}
