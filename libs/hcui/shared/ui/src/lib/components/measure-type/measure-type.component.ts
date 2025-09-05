import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-measure-type',
  templateUrl: './measure-type.component.html',
  styleUrls: ['./measure-type.component.scss'],
  standalone: false
})
export class MeasureTypeComponent implements OnInit {
  @Input() selectedMeasureType: ItemMeasureType
  @Input() title: string;
  @Input() disabled: boolean;

  @Output() measureTypeChanged = new EventEmitter();
  types = [];

  constructor(private translation: TranslocoService) { }

  ngOnInit(): void {
    this.types = [
      { value: ItemMeasureType.Count, label: this.translation.translate<string>('takeoff.countBased') },
      { value: ItemMeasureType.Length, label:  this.translation.translate<string>('takeoff.lengthBased') }
    ];

    this.selectedMeasureType = this.selectedMeasureType || ItemMeasureType.Count
  }

  onMeasureTypeChange(measureType) {
    this.measureTypeChanged.emit(measureType);
  }
}
