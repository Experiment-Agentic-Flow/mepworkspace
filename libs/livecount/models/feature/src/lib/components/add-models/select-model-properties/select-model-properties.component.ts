import { Component, EventEmitter, Output } from '@angular/core';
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

  properties: any[] = [];
  private unsubscribe$ = new Subject<void>();
  selectedProperties: any[] = [];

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
        let propertyUnsortedList = [...properties];
        this.properties = propertyUnsortedList.sort();
      });
  }

  cancelAddPropertiesModal() {
    this.close.emit();
  }

  onContinueToAddProperties() {
    this.continue.emit(this.selectedProperties);
  }

  propertyChanged(property, event) {
    if (event.target.checked && this.selectedProperties.findIndex((item) => item == property) === -1) {
      this.selectedProperties.push(property);
    } else {
      this.selectedProperties = this.selectedProperties.filter((item) => item != property);
    }
  }
}
