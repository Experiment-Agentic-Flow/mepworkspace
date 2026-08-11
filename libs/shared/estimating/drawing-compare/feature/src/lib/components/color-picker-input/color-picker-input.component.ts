import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { ColorPickerModule } from 'ngx-color-picker';
import { TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'mep-color-picker-input',
  templateUrl: './color-picker-input.component.html',
  styleUrls: ['./color-picker-input.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ColorPickerModule, TranslocoModule],
})
export class ColorPickerInputComponent {
  private readonly DEFAULT_PRESET_COLORS = [
    '#000',
    '#434343',
    '#666',
    '#999',
    '#b7b7b7',
    '#ccc',
    '#d9d9d9',
    '#efefef',
    '#f3f3f3',
    '#fff',
    '#980000',
    '#f00',
    '#f90',
    '#ff0',
    '#0f0',
    '#0ff',
    '#4a86e8',
    '#00f',
    '#90f',
    '#f0f',
  ];

  @Input() color: string = '#000000';
  @Input() disabled: boolean = false;
  @Input() presetColors: string[] = this.DEFAULT_PRESET_COLORS;
  @Input() cpPosition: string = 'bottom-left';

  @Output() readonly colorChange = new EventEmitter<string>();

  readonly disabledColor = '#CBCDD6';

  get displayColor(): string {
    return this.disabled ? this.disabledColor : this.color;
  }

  onColorPickerChange(color: string): void {
    if (!this.disabled) {
      this.colorChange.emit(color);
    }
  }
}
