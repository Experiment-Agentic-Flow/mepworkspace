import { Component, EventEmitter, Output } from '@angular/core';
import { StateService } from '../../../application-services/state.service';
import { takeUntil, filter, Subject } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../../transloco.scope';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';
import { is } from 'date-fns/locale';


@Component({
  selector: 'mep-select-model-properties',
  templateUrl: './select-model-properties.component.html',
  styleUrls: ['./select-model-properties.component.scss'],
})
export class SelectModelPropertiesComponent {
  @Output() close = new EventEmitter();
  @Output() continue = new EventEmitter<PropertyInfo[]>();
  description: string;

  properties: PropertyInfo[];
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
        this.properties = [...properties].sort((a, b) => a.id.localeCompare(b.id));
      });
  }

  cancelAddPropertiesModal() {
    this.close.emit();
  }

  onContinueToMapQuantities() {
    const selectedModelProperties: PropertyInfo[] = this.selectedProperties.map(propertyId =>
      this.properties.find(property => property.id === propertyId)
    )
    this.continue.emit(selectedModelProperties);
  }

  propertyChanged(propertyId: string, event) {
    if (event.target.checked && !this.selectedProperties.includes(propertyId)) {
      this.selectedProperties.push(propertyId);
    } else {
      this.selectedProperties = this.selectedProperties.filter((item) => item != propertyId);
    }
    this.disableProperty = (this.selectedProperties.length >= this.maxProperties);
  }

  public reset(): void {
    this.selectedProperties = [];
    this.disableProperty = false;
  }
}
