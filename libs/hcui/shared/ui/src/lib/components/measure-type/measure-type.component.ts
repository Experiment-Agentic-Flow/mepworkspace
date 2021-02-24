import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-measure-type',
  templateUrl: './measure-type.component.html',
  styleUrls: ['./measure-type.component.scss']
})
export class MeasureTypeComponent implements OnInit {
  
  @Input() selectedMeasureType: string;
  @Input() title: string;
  @Input() isDisabled: boolean;

  @Output() measureTypeChanged = new EventEmitter();

  countTranslation: string;
  lengthTranslation: string;
  types = [];

  constructor(private translation: TranslocoService) {}

  onMeasureTypeChanged($event) {
    this.measureTypeChanged.emit(this.selectedMeasureType);
  }

  ngOnInit(): void {
    this.countTranslation = this.translation.translate<string>('takeoff.countBased');
    this.lengthTranslation = this.translation.translate<string>('takeoff.lengthBased');
    this.types = [
      { value: 'count', label: this.countTranslation },
      { value: 'length', label: this.lengthTranslation }
    ];

    if(!this.selectedMeasureType) {
      this.selectedMeasureType = 'count';
    }
    else {
      this.selectedMeasureType = this.selectedMeasureType.toLocaleLowerCase();
    }

    this.onMeasureTypeChanged(null);
  }

}
