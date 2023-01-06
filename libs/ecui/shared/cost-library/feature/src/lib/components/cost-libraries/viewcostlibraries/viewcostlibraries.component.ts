import { Component, OnInit, OnDestroy, ViewChild, Output, EventEmitter } from '@angular/core';
import { CostLibrariesFacade, SystemwbsesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryDto, CostLibraryService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { Router } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import {
  BsConfirmModalComponent,
  ConfirmModalData,
  DropdownItem,
  TextInputLogic,
  SnackbarService,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  MoreKeys,
  KeyboardEventKey,
} from '@hcworkspace/ecui/ui-common';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';

enum VclMoreKeys {
  statusOnline = 'Enable Library Sharing',
  statusOffline = 'Disable Library Sharing',
}

@Component({
  selector: 'twineworkspace-viewcostlibraries',
  templateUrl: './viewcostlibraries.component.html',
  styleUrls: ['./viewcostlibraries.component.scss'],
})
export class ViewCostLibrariesComponent implements OnInit, OnDestroy {
  // Also used as snackbar id
  static readonly constRouter = 'Cost library';

  @ViewChild('costLibraryDeleteConfirmModal') costLibraryDeleteConfirmModal: BsConfirmModalComponent;
  @Output() loaderStatus = new EventEmitter<{ showLoader: boolean; showAlert: boolean }>();

  costLibrary: CostLibraryDto;
  newCostLibraries$;
  moreMenuItems: DropdownItem[] = [];
  costLibraryCollection: CostLibraryDto[];
  public name: TextInputLogic;
  deleteCostLibraryDto: CostLibraryDto;
  private unsubscribe = new Subject<void>();
  constructor(
    private costLibraryFacade: CostLibrariesFacade,
    private readonly _snackbarService: SnackbarService,
    private readonly router: Router,
    private systemWbsesFacade: SystemwbsesFacade,
    private translation: TranslocoService
  ) {
    this.name = new TextInputLogic();
  }

  ngOnInit() {
    this.newCostLibraries$ = this.costLibraryFacade.allCostlibraries$;

    this.systemWbsesFacade.isSystemWbsesLoaded$.subscribe((result) => {
      this.loaderStatus.emit({ showLoader: true, showAlert: false });
      if (result) {
        this.costLibraryFacade.loadAll();
      }
    });
    this.costLibraryFacade.allCostlibraries$.subscribe(
      (data: CostLibraryDto[]) => {
        this.loaderStatus.emit({ showLoader: false, showAlert: false });
        let defaultClList = data.filter(item => item.isDefault);
        let otherClList = data.filter(item => !item.isDefault).sort((a, b) => {
          const sampleCostLibrary = 'Sample Cost Library';
          if (a.name === sampleCostLibrary) {
            return -1;
          } else if (b.name === sampleCostLibrary) {
            return 1;
          } else {
            return FieldUtils.compareStrings(a.name, b.name);
          }
        });
        this.costLibraryCollection = [...defaultClList, ...otherClList]
      },
      () => {
        this.loaderStatus.emit({ showLoader: false, showAlert: false });
      }
    );
    this.costLibraryFacade.loadError$.pipe(takeUntil(this.unsubscribe)).subscribe(error => {
      if (error) {
        console.log("Load CL Error:", error);
        this.loaderStatus.emit({ showLoader: false, showAlert: false });
        this.showSnackbar(
          this.translation.translate('errorMessageForServiceFailures.loadingCostLibraries'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Error,
          undefined
        );
        if (this.costLibraryFacade.clearCostLibraryError)
            this.costLibraryFacade.clearCostLibraryError();
      }
    });
    this.costLibraryFacade.deletedLibrary$.pipe(takeUntil(this.unsubscribe)).subscribe((id: string) => {
      if (id) {
        this.loaderStatus.emit({ showLoader: false, showAlert: false });
        this.showSnackbar(
          this.translation.translate('libraries.costLibraries.view.snackBar.successfullyDeleted'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Success,
          undefined
        );
      }
      this.costLibraryFacade.clearDeletedLibrary();
    });
    this.costLibraryFacade.deleteError$.pipe(takeUntil(this.unsubscribe)).subscribe(error => {
      if (error) {
        this.loaderStatus.emit({ showLoader: false, showAlert: false });
        this.showSnackbar(
          this.translation.translate('errorMessageForServiceFailures.deletingLibrary'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Error,
          undefined
        );
        if (this.costLibraryFacade.clearCostLibraryError)
            this.costLibraryFacade.clearCostLibraryError();
      }
    });

    this.costLibraryFacade.updateError$.pipe(takeUntil(this.unsubscribe)).subscribe(error => {
      if (error) {
        this.showSnackbar(
          this.translation.translate('errorMessageForServiceFailures.updatingLibrary'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Error,
          undefined
        );
        if (this.costLibraryFacade.clearCostLibraryError)
            this.costLibraryFacade.clearCostLibraryError();
      }
    });

    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.loadMoreMenu();
    });

    this.translation.events$
      .pipe(filter((e) => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.loadMoreMenu();
      });
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  loadMoreMenu() {
    this.moreMenuItems.clear();

    const onlineItem = new DropdownItem(
      this.translation.translate('libraries.costLibraries.view.moreButton.enableSharing')
    );
    onlineItem.key = VclMoreKeys.statusOnline;
    this.moreMenuItems.push(onlineItem);

    const offlineItem = new DropdownItem(
      this.translation.translate('libraries.costLibraries.view.moreButton.disableSharing')
    );
    offlineItem.key = VclMoreKeys.statusOffline;
    this.moreMenuItems.push(offlineItem);

    const deleteItem = new DropdownItem(this.translation.translate('delete'));
    deleteItem.key = MoreKeys.Delete;
    this.moreMenuItems.push(deleteItem);
  }

  getMoreItems(costLibrary: CostLibraryDto): DropdownItem[] {
    const available: DropdownItem[] = [];
    if (costLibrary.isOnline) {
      const offline = this.moreMenuItems.firstOrDefault((mmi) => mmi.key === VclMoreKeys.statusOffline);
      available.push(offline);
    } else {
      const online = this.moreMenuItems.firstOrDefault((mmi) => mmi.key === VclMoreKeys.statusOnline);
      available.push(online);
    }

    const deleteItem = this.moreMenuItems.firstOrDefault((mmi) => mmi.key === MoreKeys.Delete);
    available.push(deleteItem);

    return available;
  }

  moreClicked(key: string, costLibrary: CostLibraryDto) {
    this.costLibrary = costLibrary;
    if (key === 'delete') {
      this.showDeletePopup(costLibrary);
    }
    if (key === VclMoreKeys.statusOnline || key === VclMoreKeys.statusOffline) {
      const cdto = { id: costLibrary.id, IsOnline: key === VclMoreKeys.statusOnline? true : false };
      const patch = new JsonPatch();
      patch.replace('isOnline', cdto.IsOnline);
      this.costLibraryFacade.updateCostLibrary(cdto.id, patch);

      this.costLibraryFacade.updatedLibrary$.subscribe((results) => {
        if (results) {
          if(costLibrary.id === results.id) costLibrary.isOnline = results.isOnline;
          const data = <CostLibraryDto>results;
          const lib = this.costLibraryCollection.firstOrDefault((x) => x.id === costLibrary.id);
          if (lib) {
            lib.lastModified = data?.lastModified;
          }
          
          if (key === VclMoreKeys.statusOnline && costLibrary.isOnline) {
            this.showSnackbar(
              this.translation.translate('libraries.costLibraries.view.snackBar.successfullySetToOnline'),
              SnackbarEntryActionType.None,
              SnackbarEntryMessageType.Success,
              undefined
            );
          }
          if (key === VclMoreKeys.statusOffline && !costLibrary.isOnline) {
            this.showSnackbar(
              this.translation.translate('libraries.costLibraries.view.snackBar.successfullySetToOffline'),
              SnackbarEntryActionType.None,
              SnackbarEntryMessageType.Success,
              undefined
            );
          }
        }
      });
    }
  }
  
  //To display popup
  showDeletePopup(costLibrary: CostLibraryDto) {
    this.deleteCostLibraryDto = costLibrary;
    this.showCostLibraryDeleteConfirmModal();
  }

  // Snackbar stuff
  public showSnackbar(messageId: string, actionType: SnackbarEntryActionType, messageType: SnackbarEntryMessageType, data: any) {
    this._snackbarService.show(
      ViewCostLibrariesComponent.constRouter,
      messageType,
      messageId,
      SnackbarEntryActionType.None
    );
  }

  costLibraryNavigation(costLibrary: CostLibraryDto) {
    this.router.navigate([`/libraries/costs/${costLibrary.id}`]);
  }

  onTabCostLibraryNavigation(event: KeyboardEvent, costLibrary: CostLibraryDto) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.costLibraryNavigation(costLibrary);
    }
  }

  confirmOk() {
    if (this.deleteCostLibraryDto) {
      this.loaderStatus.emit({ showLoader: true, showAlert: false });
      this.costLibraryFacade.deleteCostLibrary(this.deleteCostLibraryDto.id);
      this.deleteCostLibraryDto = null;
    }
  }

  confirmCancel() {
    this.deleteCostLibraryDto = null;
  }

  showCostLibraryDeleteConfirmModal() {
    if (this.costLibraryDeleteConfirmModal) {
      const data = new ConfirmModalData();
      data.width = '500px';

      data.title = this.translation.translate('libraries.costLibraries.view.modalPopup.deleteConfirmationTitle');
      data.paragraphs = [
        this.translation.translate('libraries.costLibraries.view.modalPopup.deleteConfirmationDescription'),
      ];

      const keywordToType = this.translation.translate("libraries.costLibraries.view.modalPopup.keywordToType");
      data.confirmText = keywordToType;
      data.inputLabel = this.translation.translate('libraries.costLibraries.view.modalPopup.deleteText', {
        keywordToType: keywordToType,
      });

      data.cancelText = this.translation.translate('cancel');
      data.okText = this.translation.translate('delete');

      data.validatorBlur = (logic): boolean => {
        logic.value = logic.value.trim();
        return true;
      };

      this.costLibraryDeleteConfirmModal.init(data);
      this.costLibraryDeleteConfirmModal.show();
    }
  }
}
