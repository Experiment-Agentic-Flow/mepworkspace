import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslocoModule, TranslocoDirective, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { DxListModule, DxTooltipModule } from 'devextreme-angular';
import DataSource from 'devextreme/data/data_source';
import { featureScopeFactory } from '../transloco.scope';

/**
 * Reusable typical list component.
 * Displays a scrollable list of typicals with DevExtreme dx-list.
 */
@Component({
  selector: 'mep-typical-list',
  templateUrl: './typical-list.component.html',
  styleUrls: ['./typical-list.component.scss'],
  standalone: true,
  imports: [CommonModule, DxListModule, DxTooltipModule, TranslocoDirective, TranslocoModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class TypicalListComponent {
  /**
   * DataSource for the typical items
   */
  @Input() dataSource?: DataSource;

  /**
   * Custom CSS class for the list container
   */
  @Input() listClass = 'typical-list';

  /**
   * Show tooltip on hover for each item
   */
  @Input() showListTooltip = false;

  @Input() typicalListSourceString = '';

  /**
   * ID for the create typical button
   */
  @Input() createButtonId = 'createTypicalButton';

  /**
   * Emitted when a typical item is clicked
   */
  @Output() listItemClick = new EventEmitter<any>();

  /**
   * Emitted when the create typical button is clicked
   */
  @Output() createTypicalClick = new EventEmitter<void>();

  onListItemClick(e: any): void {
    this.listItemClick.emit(e);
  }

  onCreateTypicalClick(): void {
    this.createTypicalClick.emit();
  }
}
