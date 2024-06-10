import { Component, EventEmitter, Output, ViewChild } from '@angular/core';
import { StateService } from '../../../application-services/state.service';
import { takeUntil, filter, Subject } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../../transloco.scope';


@Component({
  selector: 'mep-select-model-properties',
  templateUrl: './select-model-properties.component.html',
  styleUrls: ['./select-model-properties.component.scss'],
})
export class SelectModelPropertiesComponent {
  @Output() close = new EventEmitter();
  @Output() continue = new EventEmitter<string[]>();
  description: string;

  properties: { id: string; name: string; setName: string }[];
  private unsubscribe$ = new Subject<void>();
  selectedProperties: string[] = [];
  disableProperty: boolean;
  readonly maxProperties = 40;

  constructor(private stateService: StateService, private translocoService: TranslocoService) {
    this.description = this.translocoService.translate(`${featureScopeName}.newModelList.selectProperties.description`);
  }

  ngOnInit() {
    this.stateService.model3DProperties$
      .pipe(
        filter((data) => data !== undefined),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((properties) => {
        this.properties = [...properties].sort().map((property) => {
          return { id: property, name: property.split(',')[0], setName: property.split(',')[1] };
        });
      });
  }

  cancelAddPropertiesModal() {
    this.close.emit();
  }

  onContinueToAddProperties() {
    this.continue.emit(this.selectedProperties);
  }

  propertyChanged(propertyId: string, event) {
    if (event.target.checked && !this.selectedProperties.includes(propertyId)) {
      this.selectedProperties.push(propertyId);
    } else {
      this.selectedProperties = this.selectedProperties.filter((item) => item != propertyId);
    }
    this.disableProperty = (this.selectedProperties.length >= this.maxProperties);
  }
}
