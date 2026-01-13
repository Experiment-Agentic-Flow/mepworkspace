import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule } from '@jsverse/transloco';
import { DxListModule, DxTooltipModule } from 'devextreme-angular';
import DataSource from 'devextreme/data/data_source';
import { featureScopeFactory } from '../transloco.scope';

/**
 * Reusable typical list component.
 * Displays a header title, a scrollable list of typicals with DevExtreme dx-list and a "Create Typical" button as a footer.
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
  @Input() dataSource?: DataSource;
  @Input() listClass = 'typical-list';
  @Input() showListTooltip = false;
  @Input() typicalListSourceString = '';
  @Input() createButtonId = 'createTypicalButton';
  @Input() createButtonText = '';
  @Input() addToExistingTypicalTitle = '';
  @Input() maxListHeight = 152;
  @Output() listItemClick = new EventEmitter<any>();
  @Output() createTypicalClick = new EventEmitter<void>();

  onListItemClick(e: any): void {
    this.listItemClick.emit(e);
  }

  onCreateTypicalClick(): void {
    this.createTypicalClick.emit();
  }
}
