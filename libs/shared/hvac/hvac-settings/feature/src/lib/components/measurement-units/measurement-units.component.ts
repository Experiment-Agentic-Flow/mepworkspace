import { NgFor } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeName, featureScopeLoader } from '../../transloco.scope';

@Component({
  selector: 'mep-csui-measurement-units',
  templateUrl: './measurement-units.component.html',
  styleUrls: ['./measurement-units.component.scss'],
  standalone:true, 
  imports: [TranslocoModule, NgFor],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ]
})
export class MeasurementUnitsComponent {
  @Input() selectedMeasurementUnit: string | undefined;
  @Output() selectionChangedEvent = new EventEmitter<any>();

  measurementSystemKeys = Object.keys(MeasurementSystem);

  onSelectionChanged(e: any) {
    this.selectionChangedEvent.emit(e);
  }
}
