import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { HvacTakeoffFacade } from '@hcworkspace/hcui/takeoff/hvac/data-access';
import { Observable, Subject } from 'rxjs';
//import { TakeoffCommittedEventArgs } from '../takeoff-add-item/takeoff-add-item-event-args.model';


@Component({
  selector: 'mep-hvac-takeoff-panel',
  templateUrl: './hvac-takeoff-panel.component.html',
  styleUrls: ['./hvac-takeoff-panel.component.scss'],
})
export class HvacTakeoffPanelComponent {
  //@Output() takeoffCommitted = new EventEmitter<TakeoffCommittedEventArgs>();
  @Output() takeoffCommitted = new EventEmitter();
  @Output() takeoffCancelled = new EventEmitter();

  constructor(private hvacTakeoffFacade: HvacTakeoffFacade
  ) {}

  onTakeoffItemCommitted() {
    this.hvacTakeoffFacade.takeoffCommitted();
    this.takeoffCommitted.emit();
  }

  onTakeoffItemCancelled() {
    this.takeoffCancelled.emit();
  }

}
