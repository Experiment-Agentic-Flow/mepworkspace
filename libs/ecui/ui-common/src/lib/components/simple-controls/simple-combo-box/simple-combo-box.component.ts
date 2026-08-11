import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

/**
 * WORK IN PROGRESS
 */
@Component({
  selector: 'simple-combo-box',
  templateUrl: './simple-combo-box.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./simple-combo-box.component.css'],
})
export class SimpleComboBoxComponent {
  @Input() validator: (value: string) => string | undefined;
  @Input() formatter: (value: any) => string;
  @Input() selectedItem: any;
  @Input() itemsSource: any[];
}
