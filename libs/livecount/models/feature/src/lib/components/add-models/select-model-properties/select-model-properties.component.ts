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
  @Output() continue = new EventEmitter<string[]>();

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
        this.properties = properties;
      });
  }

  cancelAddPropertiesModal() {
    this.close.emit();
  }

  onContinueToAddProperties() {
    this.continue.emit(this.selectedProperties);
  }

  addModels() {
    this.close.emit();
  }

  propertyChanged(property, event) {
    if (event.target.checked && this.selectedProperties.findIndex((item) => item == property) === -1) {
      this.selectedProperties.push(property);
    } else {
      this.selectedProperties = this.selectedProperties.filter((item) => item != property);
    }
  }
}
