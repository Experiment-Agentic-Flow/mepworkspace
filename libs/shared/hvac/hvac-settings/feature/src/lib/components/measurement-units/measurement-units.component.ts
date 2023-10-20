import { NgFor } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { TranslocoModule } from '@ngneat/transloco';

@Component({
  standalone:true, 
  imports: [TranslocoModule, NgFor],
  selector: 'mep-csui-measurement-units',
  templateUrl: './measurement-units.component.html',
  styleUrls: ['./measurement-units.component.scss'],
})
export class MeasurementUnitsComponent {
  @Input() selectedMeasurementUnit: string | undefined;
  @Output() selectionChangedEvent = new EventEmitter<any>();

  measurementSystemKeys = Object.keys(MeasurementSystem);

  onSelectionChanged(e: any) {
    this.selectionChangedEvent.emit(e);
  }
}
