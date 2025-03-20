import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../../../transloco.scope';

@Component({
  selector: 'mep-item-type-cell-template',
  templateUrl: './item-type-cell-template.component.html',
  styleUrls: ['./item-type-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class ItemTypeCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private translocoService: TranslocoService,
    private dialogService: MepDialogService
  ) {
    super();
  }

  getLookupDataSource = (rowData) => {
    return super.loadCellLookupData(rowData);
  };

  itemTypeChanged(cell, event: any) {
    let itemType: string = event.value;
    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate(featureScopeName + '.changeItemType.title'),
      message: this.translocoService.translate(featureScopeName + '.changeItemType.message'),
      primaryButtonText: this.translocoService.translate(featureScopeName + '.changeItemType.confirm'),
      secondaryButtonText: this.translocoService.translate(featureScopeName + '.cancel'),
      dialogWidth: '316px',
      useInnerHTML: true,
    });

    const itemTypeChangeConfirmationDialog = this.dialogService.customDialog(dialogOptions);

    itemTypeChangeConfirmationDialog.afterClosed$.subscribe((dialogResponse) => {
      if (dialogResponse) {
        cell.setValue(itemType);
        cell.component.saveEditData();
        this.quantityTakeoffManagerFacade.setUpdatedItemType(itemType);
      } else {
        cell.component.cancelEditData();
      }
    });
  }

  isElement(data) {
    return data.parentId !== null;
  }
}
