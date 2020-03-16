import { Component, ViewChild, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Key } from '@grapecity/wijmo';

import { EstimateDto } from "apps/twineui/src/app/dto/estimate";
import { EstimateService } from 'libs/twine-persist/src/lib/estimates/services/estimate.service';
import { BsConfirmModalComponent, ConfirmModalData } from 'libs/twine-libraries/src/lib/common/modals/bs-confirm-modal.component';
import { DropdownItem } from 'libs/twine-libraries/src/lib/common/BaseDropdown';
import { nameof } from 'libs/twine-libraries/src/lib/utils/nameof';
import { SnackbarService } from 'libs/twine-libraries/src/lib/common/snackbar/SnackbarService';
import { DateTimeFormats } from 'libs/twine-libraries/src/lib/common/localization/DateTimeFormats';
import { TranslocoService } from '@ngneat/transloco';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from 'libs/twine-libraries/src/lib/common/snackbar/SnackbarEntry';
import { MoreKeys } from "libs/twine-libraries/src/lib/common/MoreMenuComponent";
import { EstimatesFacade } from 'libs/twine-persist/src/lib/+state/estimates/estimates.facade';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'hcworkspace-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.css', '../../../../../twine-libraries/src/lib/common/modals/bs-modal.css']
})
export class EstimatesComponent implements OnInit, OnDestroy {
  @ViewChild('confirmModal', { static: true }) confirmModal: BsConfirmModalComponent;

  menuItems: DropdownItem[] = [];
  estimates: EstimateDto[] = [];
  sortColumn: string = nameof<EstimateDto>('modifiedDate');
  sortAscending: boolean = false;
  arrowIcon: string;
  estimatesLoaded: boolean = false;
  private ngUnSubscribe = new Subject();

  constructor(private readonly router: Router,
    private readonly snackbarService: SnackbarService,
    private readonly translation: TranslocoService,
    public readonly dateTimeFormats: DateTimeFormats,
    private readonly estimatesFacade: EstimatesFacade) {
  }

  ngOnInit() {
    // TODO: Uncomment when ready
    //this.loadingEstimates.start();

    // this.estimateService.get().subscribe(
    //   data => this.init(data),
    //   error => console.log("Error getting estimates", error)
    // );

    this.estimatesFacade.allEstimates$.pipe(takeUntil(this.ngUnSubscribe)).subscribe(estimates => {
      this.init(estimates);
    });

    this.estimatesFacade.deletedEstimate$.pipe(takeUntil(this.ngUnSubscribe)).subscribe(id => {
      if (id && id === this.idRemoving) {
        const estimate = this.estimates.mustFind(est => est.id === id);
        this.showSnackbar(this.translation.translate('estimates.deleteEstimate.success'), SnackbarEntryActionType.Undo, { action: MoreKeys.Delete, item: estimate });
        this.idRemoving = undefined;
      }

      this.estimatesFacade.clearDeletedEstimate();
    })

    this.estimatesFacade.error$.pipe(takeUntil(this.ngUnSubscribe)).subscribe(error => {
      if (error) {
        if (error.type === 'load') {
          console.log("Error getting estimates", error.message)
        }
        else if (error.type === 'delete') {
          console.log("Error occured while deleting estimate", error.message)
        }
        else if (error.type === 'update') {
          console.log("Error occured while restoring estimate", error.message)
        }
      }
    });

    this.menuItems.push(new DropdownItem(this.translation.translate('delete')));
    // TODO: Rename item

    this.estimatesFacade.loadAll();
  }

  ngOnDestroy() {
    this.estimatesFacade.clearEstimatesState();
    this.ngUnSubscribe.next();
    this.ngUnSubscribe.complete();
  }

  init(estimates: EstimateDto[]) {
    this.estimates = estimates;
    this.estimates.forEach(es => {
      if (es.modifiedDate == null) {
        // New ones have no modifiedDate, so copy createdDate
        es.modifiedDate = es.createdDate;
      }
    });
    this.arrowIcon = this.fmtSortIcon();
    this.sortByColumn();
    this.estimatesLoaded = true;
    //console.log("init: Got estimates", this.estimates)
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
    this.arrowIcon = this.fmtSortIcon();
    this.sortByColumn();
  }

  private fmtSortIcon(): string {
    return 'ticons-' + (this.sortAscending ? 'arrow_upward' : 'arrow_downward');
  }

  private sortByColumn() {
    switch (this.sortColumn) {
      case nameof<EstimateDto>('name'):
        if (this.sortAscending) {
          this.estimates = this.estimates.filter(e => !e.isDeleted).sort((a, b) => {
            if (a.name == null || b.name == null) {
              return -1;
            }
            return a.name.localeCompare(b.name);
          });
        } else {
          this.estimates = this.estimates.filter(e => !e.isDeleted).sort((a, b) => {
            if (a.name == null || b.name == null) {
              return -1;
            }
            return b.name.localeCompare(a.name)
          });
        }
        break;
      case nameof<EstimateDto>('estimatorName'):
        if (this.sortAscending) {
          this.estimates = this.estimates.filter(e => !e.isDeleted).sort((a, b) => {
            if (a.estimatorName == null || b.estimatorName == null) {
              return -1;
            }
            return a.estimatorName.localeCompare(b.estimatorName);
          });
        } else {
          this.estimates = this.estimates.filter(e => !e.isDeleted).sort((a, b) => {
            if (a.estimatorName == null || b.estimatorName == null) {
              return -1;
            }
            return b.estimatorName.localeCompare(a.estimatorName);
          });
        }

        break;
      case nameof<EstimateDto>('modifiedDate'):
        if (this.sortAscending) {
          this.estimates = this.estimates.filter(e => !e.isDeleted).sort((a, b) => {
            if (a.modifiedDate == null || b.modifiedDate == null) {
              return -1;
            }
            return new Date(a.modifiedDate).getTime() - new Date(b.modifiedDate).getTime();
          });
        } else {
          this.estimates = this.estimates.filter(e => !e.isDeleted).sort((a, b) => {
            if (a.modifiedDate == null || b.modifiedDate == null) {
              return -1;
            }
            return new Date(b.modifiedDate).getTime() - new Date(a.modifiedDate).getTime();
          });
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
  showSnackbar(message: string, actionType: SnackbarEntryActionType, data: any) {
    this.snackbarService.show("hcworkspace-estimates", SnackbarEntryMessageType.Success, message, actionType, data => this.onSnackbarUndo(data), data);
  }

  private showRemovePopup() {
    this.confirmWhat = ModalOps.removeEstimate;

    const data = new ConfirmModalData();
    data.modalClass = "modal-lg";
    data.width = "520px";

    data.title = this.translation.translate('estimates.deleteEstimate.title');
    data.paragraphs = [this.translation.translate('estimates.deleteEstimate.para1', { 'estimateName': this.estimates.mustFind(es => es.id == this.idRemoving).name })];

    data.inputLabel = this.translation.translate('estimates.deleteEstimate.label');
    data.okText = this.translation.translate('delete');
    data.confirmText = data.okText.toLocaleLowerCase();

    data.cancelText = this.translation.translate('cancel');

    data.validatorBlur = (logic): boolean => {
      logic.value = logic.value.trim();
      return true;
    }

    this.confirmModal.init(data);
    this.confirmModal.show();
  }

  private removeEstimate() {
    const estimate = this.estimates.mustFind(est => est.id === this.idRemoving);
    this.estimatesFacade.deleteEstimate(estimate.id);
  }

  onSnackbarUndo(data: any) {
    const estimate = data.item;
    estimate.isDeleted = false;
    this.estimatesFacade.updateEstimate(estimate);
  }

  private confirmWhat: ModalOps;
  private idRemoving: string;
}

enum ModalOps {
  removeEstimate = "removeEstimate"
}
