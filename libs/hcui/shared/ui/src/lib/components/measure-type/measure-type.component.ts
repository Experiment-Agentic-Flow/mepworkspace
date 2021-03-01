import { AfterContentInit, AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-measure-type',
  templateUrl: './measure-type.component.html',
  styleUrls: ['./measure-type.component.scss']
})
export class MeasureTypeComponent implements OnInit {

  _selectedMeasureType: string;
  @Input() set selectedMeasureType(value: string) {
    if (!value || (value != undefined && this.types?.findIndex(t => t.value == value) < 0)) {
      this._selectedMeasureType = 'count';
    }
    else {
      this._selectedMeasureType = value.toLocaleLowerCase();
    }
    this.onMeasureTypeChanged(this._selectedMeasureType);
  }
  get selectedMeasureType(): string {
    return this._selectedMeasureType;
  }

  @Input() title: string;
  @Input() isDisabled: boolean;

  @Output() measureTypeChanged = new EventEmitter();

  countTranslation: string;
  lengthTranslation: string;
  types = [];

  constructor(private translation: TranslocoService) { }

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
  }
}
