import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { DxPopupModule, DxDropDownButtonModule } from 'devextreme-angular';
import { ItemClickEvent } from 'devextreme/ui/drop_down_button';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ManagePropertyContainerComponent } from '../manage-property-container/manage-property-container.component';
import { MergePropertiesModalComponent } from '../merge-properties-modal/merge-properties-modal.component';
import { MergeablePropertyItem } from '../merge-properties-modal/merge-properties-modal.model';

@Component({
  selector: 'mep-manage-property-button',
  templateUrl: './manage-property-button.component.html',
  styleUrls: ['./manage-property-button.component.scss'],
  standalone: true,
  imports: [
    TranslocoModule,
    DxPopupModule,
    DxDropDownButtonModule,
    ManagePropertyContainerComponent,
    MergePropertiesModalComponent,
  ],
})
export class ManagePropertyButtonComponent {
  @Input() activeColumnsList: PropertyInfo[];
  @Input() inactiveColumnsList: PropertyInfo[];
  @Input() disabled = false;

  @Output() columnConfigApplied = new EventEmitter<PropertyInfo[]>();
  @Output() managePropertyPopupClosed = new EventEmitter<void>();
  @Output() mergePropertiesRequested = new EventEmitter<{
    mergedName: string;
    selectedProperties: MergeablePropertyItem[];
  }>();

  private readonly featureFlagsApi = inject(FeatureFlagsApi);

  readonly isMergePropertiesEnabled = this.featureFlagsApi.getFlagStatus('LC_3DQTO_MergeProperties');

  readonly propertyDropdownItems = [
    { key: 'manage', translationKey: 'quantityTakeoffUi.manageProperty.dropdownOptions.manageProperties' },
    { key: 'merge', translationKey: 'quantityTakeoffUi.manageProperty.dropdownOptions.mergeProperties' },
  ];

  activePropertiesModal = signal<'Manage' | 'Merge' | undefined>(undefined);

  showManagePropertyPopup() {
    this.activePropertiesModal.set('Manage');
  }

  hideManagePropertyPopup() {
    this.activePropertiesModal.set(undefined);
    this.managePropertyPopupClosed.emit();
  }

  showMergePropertiesPopup() {
    this.activePropertiesModal.set('Merge');
  }

  hideMergePropertiesPopup() {
    this.activePropertiesModal.set(undefined);
  }

  onMergeRequested(event: { mergedName: string; selectedProperties: MergeablePropertyItem[] }) {
    this.activePropertiesModal.set(undefined);
    this.mergePropertiesRequested.emit(event);
  }

  applyAndClosePropertyPopup(activeList: PropertyInfo[]) {
    this.activePropertiesModal.set(undefined);
    this.columnConfigApplied.emit(activeList);
  }

  onPropertyDropdownItemClick(event: ItemClickEvent): void {
    if (event.itemData?.key === 'manage') {
      this.showManagePropertyPopup();
    } else if (event.itemData?.key === 'merge') {
      this.showMergePropertiesPopup();
    }
  }
}
