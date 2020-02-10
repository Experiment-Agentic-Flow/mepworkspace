// TODO: LOC
import { Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Key } from 'wijmo/wijmo';

import { DropdownItem } from '../common/BaseDropdown';
import { LocalizationManager } from '../common/localization/LocalizationManager';
import { EstimateDto } from "apps/twineui/src/app/dto/estimate-dto";
import { EstimateService } from 'libs/twine-persist/src/lib/estimates/services/estimate.service';
import { MoreKeys } from "libs/twine-libraries/src/lib/common/MoreMenuComponent";
import { SnackbarService } from "../common/snackbar/SnackbarService"
import { SnackbarEntryMessageType, SnackbarEntryActionType } from "../common/snackbar/SnackbarEntry"
import { DateTimeFormats } from "../common/localization/DateTimeFormats";
import { WaitingTextLogic } from "../../../../../libs/twine-libraries/src/lib/common/WaitingTextLogic";
import { nameof } from "../utils/nameof";
import { BsConfirmModalComponent, ConfirmModalData } from "../common/modals/bs-confirm-modal.component"
import { KeysDownDirective } from '../common/directives/on-keys/keysdown.directive';

@Component({
  selector: 'hcworkspace-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.css', '../common/modals/bs-modal.css']
})
export class EstimatesComponent {
  @ViewChild('confirmModal', { static: true }) confirmModal: BsConfirmModalComponent;

  menuItems: DropdownItem[] = [];
  // TODO
  get estimates(): EstimateDto[] {
    return this.estimateService.estimates
  }
  sortColumn: string = nameof<EstimateDto>('lastModified');
  sortAscending: boolean = false;
  arrowIcon: string;
  createEstimateText: string;

  readonly loadingEstimates: WaitingTextLogic;

  constructor(private readonly router: Router,
    // Might use facade instead
    private readonly estimateService: EstimateService,
    private readonly snackbarService: SnackbarService,
    public readonly dateTimeFormats: DateTimeFormats) {
    // TODO: Use MEP spinner
    this.loadingEstimates = new WaitingTextLogic("Loading Estimates list");
  }

  ngOnInit() {
    // TODO: Uncomment when ready
    //this.loadingEstimates.start();

    // TODO
    //this.estimates = this.estimateService.get();

    this.arrowIcon = 'ticons-' + (this.sortAscending? 'arrow_upward' : 'arrow_downward');
    this.sortByColumn();

    this.createEstimateText = LocalizationManager.getElementText('Create_Estimate');
    this.menuItems.push(new DropdownItem(LocalizationManager.getElementText('Generic_Delete')));
    // TODO: Rename item
  }

  onKeyUpColumnHeader(event: KeyboardEvent, columnName: string) {
    if (event.keyCode == Key.Enter || event.keyCode == Key.Space) {
      this.sort(columnName);
    }
  }
  
  showSortIcon(columnName: string): boolean {
    return this.estimates.any(est => !est.isDeleted) && this.sortColumn == columnName;
  }

  sort(columnName: string) {
    this.sortColumn = columnName;
    this.sortAscending = !this.sortAscending;
    this.arrowIcon = 'ticons-' + (this.sortAscending? 'arrow_upward' : 'arrow_downward');
    this.sortByColumn();
  }

  private sortByColumn() {
    switch (this.sortColumn) {
      case nameof<EstimateDto>('name'):
        if (this.sortAscending) {
          this.estimateService.estimates = this.estimates.sort((a, b) => a.name.localeCompare(b.name));
        } else {
          this.estimateService.estimates = this.estimates.sort((a, b) => b.name.localeCompare(a.name));
        }
        break;
      case nameof<EstimateDto>('lastModifiedBy'):
        if (this.sortAscending) {
          this.estimateService.estimates = this.estimates.sort((a, b) => a.lastModifiedBy.localeCompare(b.lastModifiedBy));
        } else {
          this.estimateService.estimates = this.estimates.sort((a, b) => b.lastModifiedBy.localeCompare(a.lastModifiedBy));
        }
        break;
      case nameof<EstimateDto>('lastModified'):
        if (this.sortAscending) {
          this.estimateService.estimates = this.estimates.sort((a, b) => (new Date(a.lastModified).getTime() - new Date(b.lastModified).getTime()));
        } else {
          this.estimateService.estimates = this.estimates.sort((a, b) => (new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime()));
        }
        break;
    }
  }

  navToCreate() {
    this.router.navigate(["/estimates/create"]);
  }

  navigateToEstimate(id: string) {
    this.router.navigate([`/estimates/${id}`]);
  }

  onKeyUpEstimate(event: KeyboardEvent, id: string) {
    if (event.keyCode == Key.Enter || event.keyCode == Key.Space) {
      this.navigateToEstimate(id);
    }
  }

  moreClicked(id: string) {
    // TODO: Rename op
    this.idRemoving = id;
    this.showRemovePopup();
  }

  confirmOk() {
    switch (this.confirmWhat) {
      case ModalOps.removeEstimate:
        this.removeEstimate();
        break;
    }
  }

  confirmCancel() {
    this.confirmWhat = undefined;
    this.idRemoving = undefined;
  }

  // Snackbar stuff
  showSnackbar(messageId: string, messageArgs: string[], actionType: SnackbarEntryActionType, data: any) {
    this.snackbarService.show("hcworkspace-estimates", SnackbarEntryMessageType.Success, LocalizationManager.getElementText(messageId, messageArgs), actionType, data => this.onSnackbarUndo(data), data);
  }

  private showRemovePopup() {
    this.confirmWhat = ModalOps.removeEstimate;

    const data = new ConfirmModalData();
    data.modalClass = "modal-lg";
    data.width = "520px";

    // TODO: Use transloco
    data.title = LocalizationManager.getElementText('removeEstimate_title');
    data.paragraphs = [LocalizationManager.getElementText('removeEstimate_para1')];

    data.inputLabel = LocalizationManager.getElementText('removeEstimate_label');
    data.confirmText = LocalizationManager.getElementText("removeEstimate_remove").toLocaleLowerCase();

    data.cancelText = LocalizationManager.getElementText('Generic_Cancel');
    data.okText = LocalizationManager.getElementText('removeEstimate_remove');

    data.validatorBlur = (logic): boolean => {
        logic.value = logic.value.trim();
        return true;
    }

    this.confirmModal.init(data);
    this.confirmModal.show();
  }

  private removeEstimate() {
    const estimate = this.estimates.mustFind(est => est.id === this.idRemoving);
    // TODO: Use service's
    //this.estimates.remove(estimate);
    console.log("TODO: Server soft-deletes: " + this.idRemoving);

    // And do this upon success
    this.showSnackbar("Estimate_Deleted", [estimate.name], SnackbarEntryActionType.Undo, { action: MoreKeys.Delete, item: estimate });
    estimate.isDeleted = true;
    this.idRemoving = undefined;
  }

  private onSnackbarUndo(data: any) {
    console.log("TODO: Server restores: " + data.item.name)
    this.onEstimateRestored(data.item);
  }

  private onEstimateRestored(estimate: EstimateDto) {
    estimate.isDeleted = undefined;
  }

  private confirmWhat: ModalOps;
  private idRemoving: string;
}

enum ModalOps {
  removeEstimate = "removeEstimate"
}