import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { DxPopupModule, DxDropDownButtonModule } from 'devextreme-angular';
import { ItemClickEvent } from 'devextreme/ui/drop_down_button';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ManagePropertyContainerComponent } from '../manage-property-container/manage-property-container.component';
import { MergePropertiesModalComponent } from '../merge-properties-modal/merge-properties-modal.component';

@Component({
  selector: 'mep-manage-property-button',
  templateUrl: './manage-property-button.component.html',
  styleUrls: ['./manage-property-button.component.scss'],
  standalone: true,
  imports: [TranslocoModule, DxPopupModule, DxDropDownButtonModule, ManagePropertyContainerComponent, MergePropertiesModalComponent],
})
export class ManagePropertyButtonComponent {
  @Input() activeColumnsList: PropertyInfo[];
  @Input() inactiveColumnsList: PropertyInfo[];
  @Input() disabled = false;

  @Output() columnConfigApplied = new EventEmitter<PropertyInfo[]>();
  @Output() managePropertyPopupClosed = new EventEmitter<void>();

  private readonly featureFlagsApi = inject(FeatureFlagsApi);

  readonly isMergePropertiesEnabled = this.featureFlagsApi.getFlagStatus('LC_3DQTO_MergeProperties');

  readonly propertyDropdownItems = [
    { key: 'manage', translationKey: 'quantityTakeoffUi.manageProperty.dropdownOptions.manageProperties' },
    { key: 'merge', translationKey: 'quantityTakeoffUi.manageProperty.dropdownOptions.mergeProperties' },
  ];

  showManagePropertyModal = false;
  showMergePropertiesModal = false;

  showManagePropertyPopup() {
    this.showManagePropertyModal = true;
  }

  hideManagePropertyPopup() {
    this.showManagePropertyModal = false;
    this.managePropertyPopupClosed.emit();
  }

  showMergePropertiesPopup() {
    this.showMergePropertiesModal = true;
  }

  hideMergePropertiesPopup() {
    this.showMergePropertiesModal = false;
  }

  applyAndClosePropertyPopup(activeList: PropertyInfo[]) {
    this.showManagePropertyModal = false;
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
