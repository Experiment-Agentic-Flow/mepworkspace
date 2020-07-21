import { Component, ViewChild, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Key } from '@grapecity/wijmo';

import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import {
  BsConfirmModalComponent,
  DropdownItem,
  nameof,
  SnackbarService,
  DateTimeFormats,
  SnackbarEntryActionType,
  MoreKeys,
  SnackbarEntryMessageType,
  ConfirmModalData
} from '@hcworkspace/twine-libraries';
import {
  MEPEstimateDto,
  EstimatesFacade,
  SystemwbsesFacade,
  WbsTypeDto,
  WbsTypeClients,
  JsonPatch
} from '@hcworkspace/twine-persist';

@Component({
  selector: 'hcworkspace-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.css']
})
export class EstimatesComponent implements OnInit, OnDestroy {
  @ViewChild('confirmModal', { static: true }) confirmModal: BsConfirmModalComponent;

  menuItems: DropdownItem[] = [];
  estimates: MEPEstimateDto[] = [];
  sortColumn: string = nameof<MEPEstimateDto>('modifiedDate');
  sortAscending: boolean = false;
  arrowIcon: string;
  estimatesLoaded: boolean = false;
  private ngUnSubscribe = new Subject();
  allEstimateWbsTypes: WbsTypeDto[];

  constructor(
    private readonly router: Router,
    private readonly snackbarService: SnackbarService,
    private readonly translation: TranslocoService,
    public readonly dateTimeFormats: DateTimeFormats,
    private readonly estimatesFacade: EstimatesFacade,
    private systemWbsesFacade: SystemwbsesFacade
  ) {}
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
        this.showSnackbar(
          this.translation.translate('estimates.deleteEstimate.success'),
          SnackbarEntryActionType.Undo,
          { action: MoreKeys.Delete, item: estimate }
        );
        this.idRemoving = undefined;
      }

      this.estimatesFacade.clearDeletedEstimate();
    });

    this.estimatesFacade.error$.pipe(takeUntil(this.ngUnSubscribe)).subscribe(error => {
      if (error) {
        if (error.type === 'load') {
          console.log('Error getting estimates', error.message);
        } else if (error.type === 'delete') {
          console.log('Error occured while deleting estimate', error.message);
        } else if (error.type === 'update') {
          console.log('Error occured while restoring estimate', error.message);
        }
      }
    });

    //To clear the delete estimate wbstype snackbar
    this.systemWbsesFacade.deletedWbsType$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((id: string) => {
      if (id) {
        console.log('Estimate wbs sucessfully deleted', id);
      }
      this.systemWbsesFacade.clearDeletedWbsType();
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

  init(estimates: MEPEstimateDto[]) {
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

  sortByColumn() {
    let estimates = [];
    switch (this.sortColumn) {
      case nameof<MEPEstimateDto>('name'):
        if (this.sortAscending) {
          estimates = this.estimates.sort((a, b) => {
            if (a.name == null || b.name == null) {
              return -1;
            }
            return a.name.localeCompare(b.name);
          });
        } else {
          estimates = this.estimates.sort((a, b) => {
            if (a.name == null || b.name == null) {
              return -1;
            }
            return b.name.localeCompare(a.name);
          });
        }
        break;
      case nameof<MEPEstimateDto>('estimatorName'):
        if (this.sortAscending) {
          estimates = this.estimates.sort((a, b) => {
            if (a.estimatorName == null || b.estimatorName == null) {
              return -1;
            }
            return a.estimatorName.localeCompare(b.estimatorName);
          });
        } else {
          estimates = this.estimates.sort((a, b) => {
            if (a.estimatorName == null || b.estimatorName == null) {
              return -1;
            }
            return b.estimatorName.localeCompare(a.estimatorName);
          });
        }

        break;
      case nameof<MEPEstimateDto>('modifiedDate'):
        if (this.sortAscending) {
          estimates = this.estimates.sort((a, b) => {
            if (a.modifiedDate == null || b.modifiedDate == null) {
              return -1;
            }
            return new Date(a.modifiedDate).getTime() - new Date(b.modifiedDate).getTime();
          });
        } else {
          estimates = this.estimates.sort((a, b) => {
            if (a.modifiedDate == null || b.modifiedDate == null) {
              return -1;
            }
            return new Date(b.modifiedDate).getTime() - new Date(a.modifiedDate).getTime();
          });
        }
        break;
    }

    this.estimates = [...estimates];
  }

  navToCreate() {
    this.router.navigate(['/estimates/create']);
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
    this.systemWbsesFacade.allSystemWbses$.subscribe(data => {
      if (data) {
        let estimateWbses = data.filter(wbs => wbs.clientId == id);
        this.allEstimateWbsTypes = estimateWbses.filter(wt => wt.wbsTypeClient == WbsTypeClients.estimate);
      }
    });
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
    this.snackbarService.show(
      'hcworkspace-estimates',
      SnackbarEntryMessageType.Success,
      message,
      actionType,
      data => this.onSnackbarUndo(data),
      data
    );
  }

  private showRemovePopup() {
    this.confirmWhat = ModalOps.removeEstimate;

    const data = new ConfirmModalData();
    data.modalClass = 'modal-lg';
    data.width = '520px';

    data.title = this.translation.translate('estimates.deleteEstimate.title');
    data.paragraphs = [
      this.translation.translate('estimates.deleteEstimate.para1', {
        estimateName: this.estimates.mustFind(es => es.id == this.idRemoving).name
      })
    ];

    data.inputLabel = this.translation.translate('estimates.deleteEstimate.label');
    data.okText = this.translation.translate('delete');
    data.confirmText = data.okText.toLocaleLowerCase();

    data.cancelText = this.translation.translate('cancel');

    data.validatorBlur = (logic): boolean => {
      logic.value = logic.value.trim();
      return true;
    };

    this.confirmModal.init(data);
    this.confirmModal.show();
  }

  removeEstimate() {
    const estimate = this.estimates.mustFind(est => est.id === this.idRemoving);
    this.estimatesFacade.deleteEstimate(estimate.id);
    this.allEstimateWbsTypes.forEach(wbsType => {
      if (wbsType) {
        this.systemWbsesFacade.deleteWbsType(wbsType.id);
      }
    });
  }

  onSnackbarUndo(data: any) {
    const estimate = data.item;
    estimate.isDeleted = false;
    this.estimatesFacade.updateEstimate(estimate);
    const patch = new JsonPatch();
    patch.replace('isDeleted', false);

    this.allEstimateWbsTypes.forEach(wbsType => {
      if (wbsType) {
        if (wbsType.clientId == data.id) {
          this.systemWbsesFacade.updateWbsType(wbsType.id, patch);
        }
      }
    });
  }

  private confirmWhat: ModalOps;
  idRemoving: string;
}

enum ModalOps {
  removeEstimate = 'removeEstimate'
}
