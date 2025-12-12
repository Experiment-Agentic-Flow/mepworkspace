import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, ViewChild, inject } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule } from '@jsverse/transloco';
import { DxListComponent, DxListModule, DxTooltipModule } from 'devextreme-angular';
import { Observable } from 'rxjs';
import DataSource from 'devextreme/data/data_source';
import { TypicalsFacade, TypicalsService } from '@hcworkspace/hcui/typicals/data-access';
import { featureScopeFactory } from '../transloco.scope';

/**
 * Typical selection component for context menus.
 * Provides UI for adding items to existing typicals or creating new ones.
 * Designed to be dynamically loaded into context menu items.
 */
@Component({
  selector: 'mep-typical-context-menu',
  templateUrl: './typical-context-menu.component.html',
  styleUrls: ['./typical-context-menu.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, DxListModule, DxTooltipModule, TranslocoDirective, TranslocoModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class TypicalContextMenuComponent {
  @ViewChild(DxListComponent, { static: false }) list?: DxListComponent;

  /**
   * IDs of grid items to add to the selected typical
   */
  @Input() itemIdsToAdd: string[] = [];

  /**
   * Optional observable to disable the component
   */
  @Input() disableButton$?: Observable<boolean>;

  /**
   * Emitted when user selects an existing typical
   */
  @Output() typicalSelected = new EventEmitter<{
    typicalId: string;
    itemIds: string[];
  }>();

  /**
   * Emitted when user clicks "Create Typical" button
   */
  @Output() createNewTypical = new EventEmitter<{ itemIds: string[] }>();

  existingTypicalItems?: DataSource;

  private typicalsService = inject(TypicalsService);
  private typicalsFacade = inject(TypicalsFacade);

  /**
   * Initialize the typical list data source.
   * Called when component is rendered in context menu.
   */
  ngOnInit(): void {
    this.loadTypicals();
  }

  /**
   * Load existing typicals from the service
   */
  loadTypicals(): void {
    this.existingTypicalItems = this.typicalsService.getDataSourceConfiguration(this.existingTypicalItems);
  }

  /**
   * Handle typical item selection
   */
  onItemClick(e: any): void {
    const typicalHeaderId = e.itemData.id.toString();
    this.typicalSelected.emit({
      typicalId: typicalHeaderId,
      itemIds: this.itemIdsToAdd,
    });
  }

  /**
   * Handle "Create Typical" button click
   */
  onCreateTypicalClick(): void {
    this.createNewTypical.emit({
      itemIds: this.itemIdsToAdd,
    });
  }
}
