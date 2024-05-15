import { Component, EventEmitter, Output } from '@angular/core';
import { QuantityTakeoffService } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { ItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { StateService } from '../../../application-services/state.service';
import { takeUntil, filter, Subject } from 'rxjs';

@Component({
  selector: 'mep-select-model-properties',
  templateUrl: './select-model-properties.component.html',
  styleUrls: ['./select-model-properties.component.scss'],
})
export class SelectModelPropertiesComponent {
  @Output() close = new EventEmitter();
  properties: any[] = [];
  private unsubscribe$ = new Subject<void>();
  selectedProperties: any[] = [];

  constructor(private stateService: StateService) {}

  ngOnInit() {
    debugger;
    this.stateService.model3DProperties$
      .pipe(
        filter((data) => data !== undefined),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((properties) => {
        console.log(properties);
        this.properties = properties;
      });
  }

  cancelAddPropertiesModal() {
    this.close.emit();
  }

  onContinueToAddItemTypes() {
    this.close.emit();
  }

  addModels() {
    this.close.emit();
  }

  propertyChanged(property,event) {
    console.log(property);
  }
}
