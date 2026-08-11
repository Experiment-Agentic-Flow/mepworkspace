import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule } from '@jsverse/transloco';
import { DxListModule, DxTooltipModule } from 'devextreme-angular';
import DataSource from 'devextreme/data/data_source';
import { featureScopeFactory } from '../transloco.scope';
import { ItemClickEvent } from 'devextreme/ui/list';

/**
 * Reusable typical base component.
 * Displays a header title, a scrollable list of typicals with DevExtreme dx-list and a "Create Typical" button as a footer.
 */
@Component({
  selector: 'mep-typical-selection-base',
  templateUrl: './typical-selection-base.component.html',
  styleUrls: ['./typical-selection-base.component.scss'],
  standalone: true,
  imports: [DxListModule, DxTooltipModule, TranslocoDirective, TranslocoModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class TypicalSelectionBaseComponent {
  @Input() dataSource?: DataSource;
  @Input({ required: true }) typicalListSourceString!: string;
  @Input() showListTooltip = false;
  @Output() listItemClick = new EventEmitter<number>();
  @Output() createTypicalClick = new EventEmitter<void>();

  onListItemClick(e: ItemClickEvent): void {
    this.listItemClick.emit(e.itemData.id);
  }

  onCreateTypicalClick(): void {
    this.createTypicalClick.emit();
  }
}
