import { Component, OnInit, OnDestroy, AfterViewInit, AfterViewChecked, ViewChild } from "@angular/core";
import { TranslocoService, TranslocoDirective } from "@jsverse/transloco";
import { FieldPath, FocusHelper, TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import { DataType, SimpleColumnInfo } from "@hcworkspace/ecui/utils-common-model";
import {
  SnackbarService,
  BreadcrumbItem,
  DropdownItem,
  MoreKeys,
  EmptyStateData,
  TableGetRowInfo,
  FindState,
  TitleBarService,
  TitleBarMode,
  BsConfirmModalComponent,
  BsSimpleModalComponent,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  BaseModalData,
  ConfirmModalData,
  ComboTitleComponent,
  TableComponent,
  SpinnerComponent
} from "@hcworkspace/ecui/ui-common";
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { WbsHierarchy } from "@hcworkspace/ecui/shared/work-breakdown-structures/data-access";
import { WbsLoadSaveService, WbsTypeClients } from "@hcworkspace/ecui/shared/work-breakdown-structures/data-access";
import { CostLibraryService } from "@hcworkspace/ecui/shared/cost-library/data-access";
import { Router } from "@angular/router";
import { takeUntil,  } from "rxjs/operators";
import { Subject } from "rxjs";
import { HttpErrorResponse } from "@angular/common/http";
import { NgIf } from "@angular/common";

export enum WbsMoreKeys {
  statusOnline = 'Enable WBS Table Sharing',
  statusOffline = 'Disable WBS Table Sharing',
  deleteWbsHierarchy = 'delete',
}

@Component({
  selector: "twineworkspace-wbshierarchiestable",
  templateUrl: "./wbs-table.component.html",
  styleUrls: ["./wbs-table.component.scss"],
  imports: [TranslocoDirective, NgIf, ComboTitleComponent, TableComponent, SpinnerComponent, BsConfirmModalComponent, BsSimpleModalComponent]
})
export class WbsHierarchyTableComponent implements OnInit, OnDestroy, AfterViewChecked {
  static readonly constRouter = 'WBS Type';
  private unsubscribe = new Subject<void>();

  @ViewChild('wbsTypeDeleteConfirmModal') wbsTypeDeleteConfirmModal: BsConfirmModalComponent;
  @ViewChild('wbsTypeCantDeleteModal') wbsTypeCantDeleteModal: BsSimpleModalComponent;
  @ViewChild('wbsTypeCantChangeOnlineModal') wbsTypeCantChangeOnlineModal: BsSimpleModalComponent;

  readonly breadcrumbItems: BreadcrumbItem[] = [];
  private translationLanguageChanged: TranslationLanguageChanged;
  private focusHelper = new FocusHelper();
  public emptyStateData: EmptyStateData;
  public tableGetRowInfo: TableGetRowInfo;
  public initialSortFieldName = "";
  public activateColumnFieldName = "";
  public findState: FindState;
  wbsHierarchiesLoaded: boolean = false;
  wbsHierarchiesLoadFailed: boolean = false;
  wbsHierarchyColumnInfos: SimpleColumnInfo[] = [];
  selectedWbsHierarchy: WbsHierarchy;
  wbsHierarchyToDelete: WbsHierarchy;
  disableCreateButton: boolean = false;
  
  allWbsHierarchies: WbsHierarchy[] = [];

  showSpace = false;
  showTitleInTitleBar = true;

  moreMenuItems: DropdownItem[] = [];  

  constructor(
      public wbsLoadSave: WbsLoadSaveService,
      private readonly router: Router,
      private costLibraryService: CostLibraryService,
      private readonly snackbarService: SnackbarService,
      private titleBarService: TitleBarService,
      private translation: TranslocoService
  ) {
      this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
      this.languageChanged();

      // if we need custom behavior
      this.tableGetRowInfo = new TableGetRowInfo();
      this.tableGetRowInfo.getToggleInfo = (row: WbsHierarchy) => this.wbsHierarchyGetRowToggleInfo(row);

      this.findState = new FindState(translation);
      this.initializeFindState(this.findState);
      this.initializeEmptyState();
      this.setupTitleBarItem();
      this.setupWbsLoadSave();
  }

  setupWbsLoadSave() {
    this.wbsLoadSave.wbsHierarchiesLoadFailed$.pipe(takeUntil(this.unsubscribe)).subscribe(error => {
      if (error) {
        this.loadFailed(error);
      }
    });

    this.wbsLoadSave.wbsHierarchyDeleteFailed$.pipe(takeUntil(this.unsubscribe)).subscribe(error => {
      if (error) {
        this.deleteFailed(this.wbsHierarchyToDelete, error);
      }
    });

    this.wbsLoadSave.wbsHierarchyDeleted$.pipe(takeUntil(this.unsubscribe)).subscribe(id => {
      if (id) {
        this.deleteSucceeded(this.wbsHierarchyToDelete);
      }
    });    

    // deal with success or failure on update
    this.wbsLoadSave.wbsHierarchyUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe((update) => {
      if (update) {
        const fieldName = FieldPath.nameof<WbsHierarchy>("isOnline");
        const patchItemOnline = update.patch.getReplacePatchItemByFieldName(fieldName);
        const wbsHierarchy = this.allWbsHierarchies.firstOrDefault(wh => wh.id == update.wbsHierarchy.id);
        // be sure this firing is the data and change we want
        if (patchItemOnline && wbsHierarchy) {
          update.wbsHierarchy.isOnline = patchItemOnline.value;

          const translocoKey = "libraries.systemLevelTables.snackBar." + (wbsHierarchy.isOnline ? "successfullySetToOnline" : "successfullySetToOffline");
          this.showSnackbar(this.translation.translate(translocoKey));
        }
      }
    });    
  }

  wbsHierarchyGetRowToggleInfo = (item: WbsHierarchy): { hideToggle: boolean; disableToggle: boolean; toggleIsOn: boolean; } => {
    const info = { hideToggle: false, disableToggle: false, toggleIsOn: false };

    if (item.isOnline)
      info.toggleIsOn = true;

    return info;
  };

  initializeFindState(findState: FindState) {
      findState.getRowCount = () => { 
          return this.allWbsHierarchies.length;
      };

      findState.getColumnCount = () => { 
          return 1;
      };

      findState.getFindStartAt = () => {
          if ( ! this.selectedWbsHierarchy)
            return undefined;

          const rowIndex = this.allWbsHierarchies.indexOf(this.selectedWbsHierarchy); 
          return { rowIndex: rowIndex, columnIndex: 0 };
      };

      findState.getCellTextAt = (rowIndex: number, columnIndex: number) => { 
        if ( ! this.allWbsHierarchies[rowIndex])
          return "";

        return this.allWbsHierarchies[rowIndex].name; 
      };

      findState.textWasFound = (rowIndex: number, columnIndex: number) => { 
          this.selectedWbsHierarchy = this.allWbsHierarchies[rowIndex]; 
      };
  }

  ngOnInit() {
      this.wbsLoadSave.getBareWbsHierarchies().pipe(takeUntil(this.unsubscribe)).subscribe(wbsHierarchies => {
        if (wbsHierarchies)  
          this.getAllSucceeded (wbsHierarchies);
      });
  }

  getAllSucceeded(wbsHierarchies: WbsHierarchy[]) {
      this.allWbsHierarchies = wbsHierarchies.filter(wt => wt.wbsTypeClient === WbsTypeClients.system);
      // for some reason, Tim wants no row selected when we first open the page
      this.selectedWbsHierarchy = undefined; //this.allWbsHierarchies[0];
      this.wbsHierarchiesLoaded = true;
      this.initializeEmptyState();
  }

  loadFailed(error: HttpErrorResponse) {
      this.wbsHierarchiesLoadFailed = true;
      this.disableTableCreateButton(true);
      this.showSnackbar(this.translate('loadFailed'), SnackbarEntryMessageType.Error);
      this.initializeEmptyState(error);
      this.wbsLoadSave.clearLoadHierarchyFailed();
  }

  initializeEmptyState(error?: HttpErrorResponse) {
      this.emptyStateData = new EmptyStateData();
      if (this.wbsHierarchiesLoadFailed) {
          this.emptyStateData.title = this.translate("emptyStateLoadErrorTitle");
          let errorText = "";
          if (error) {
            if (typeof (error.error) == "string")
              errorText = error.error;
            else if (typeof(error.status) == "number" && error.status != 0)
               errorText = error.status.toString();
            else 
              errorText = error.statusText;
          } 
          this.emptyStateData.innerHtml = this.translate("emptyStateLoadErrorText", { errorText: errorText });
          this.emptyStateData.icon = "sad-faces.svg";
      } else if  (this.wbsHierarchiesLoaded) {
          this.emptyStateData.icon = "empty-cl-item-asm.svg";
          this.emptyStateData.title = this.translate("emptyStateNoRowsTitle");
          this.emptyStateData.innerHtml = this.translate("emptyStateNoRowsText");
      } else {
          this.emptyStateData.title = this.translate("emptyStateLoadingTitle");
          this.emptyStateData.innerHtml = this.translate("emptyStateLoadingText");
          this.emptyStateData.icon = EmptyStateData.noIcon;          
      }
  }

  ngOnDestroy(): void {
      this.translationLanguageChanged.destroy();
      this.snackbarService.clearEntry();
      this.titleBarService.clear();
      this.unsubscribe.next();
      this.unsubscribe.complete();
  }

  ngAfterViewChecked() {
      this.focusHelper.setFocusOnPendingId();
  }

  translate(key: string, optionalParams?: object): string {
      return this.translation.translate("wbsHierarchies." + key, optionalParams);
  }

  setupTitleBarItem() {
    if (this.showTitleInTitleBar) {
      const title = this.translation.translate("wbsHierarchies.title");
      this.titleBarService.titleBarMode = TitleBarMode.Name;
      this.titleBarService.setTitleBarItem({name: title, id: ""});
    }
  }

  languageChanged() {
      this.setBreadcrumbs();
      this.createColumnInfos(); 
      this.loadMoreMenu();  
      this.initializeEmptyState();
      this.setupTitleBarItem();
  }

  loadMoreMenu() {
    this.moreMenuItems.clear();
    /* use a table column to activate/deactivate
    const onlineItem = new DropdownItem(
      this.translation.translate('libraries.systemLevelTables.moreButton.enableSharing')
    );
    onlineItem.key = WbsMoreKeys.statusOnline;
    this.moreMenuItems.push(onlineItem);

    const offlineItem = new DropdownItem(
      this.translation.translate('libraries.systemLevelTables.moreButton.disableSharing')
    );
    offlineItem.key = WbsMoreKeys.statusOffline;
    this.moreMenuItems.push(offlineItem);
    */
    const deleteItem = new DropdownItem(this.translation.translate('delete'));
    deleteItem.key = WbsMoreKeys.deleteWbsHierarchy;
    this.moreMenuItems.push(deleteItem);
  }

  changeOnlineSettings(wbsHierarchy: WbsHierarchy, newValue: boolean) {
    const fieldName = FieldPath.nameof<WbsHierarchy>("isOnline");
    const patch = new JsonPatch();
    patch.replace(fieldName, newValue);

    this.wbsLoadSave.updateWbsHierarchy(wbsHierarchy, patch);
  }

  changeWbsTypeOnlineStatus(wbsHierarchy: WbsHierarchy, newValue: boolean) {
    if (!newValue) {
      this.costLibraryService.checkWbsTypeIsInUseAndOnline(wbsHierarchy.id).subscribe(
        (result) => {
          if (result) {
            this.showCantChangeOnlineModal();
          } else {
            this.changeOnlineSettings(wbsHierarchy, newValue);
          }
        },
        (error) => {
          if (error) {
            this.showSnackbar(
              this.translation.translate('errorMessageForServiceFailures.updatingOnline'),
              SnackbarEntryMessageType.Error
            );
          }
        }
      );
    } else {
      this.changeOnlineSettings(wbsHierarchy, newValue);
    }
  }

  invokeCommandOnRow(event: { row: WbsHierarchy, menuItem: string }) {
    if ( ! event || ! event.row)
        return;

    const wbsHierarchy = event.row;
    if (event.menuItem === MoreKeys.TurnOn || event.menuItem === MoreKeys.TurnOff) {
      const turnOn = event.menuItem === MoreKeys.TurnOn;
      this.changeWbsTypeOnlineStatus(event.row, turnOn);
    } else if (event.menuItem === WbsMoreKeys.deleteWbsHierarchy) {
      this.wbsHierarchyToDelete = wbsHierarchy;
      if (!wbsHierarchy.isDefault) {
          this.promptForDelete(wbsHierarchy);
      } else {
          this.showCantDeleteDefaultWbsTypeModal();
      }
    } else if (event.menuItem === MoreKeys.Up || event.menuItem === MoreKeys.Down) {
      let index = this.allWbsHierarchies.indexOf(event.row);
      if (event.menuItem === MoreKeys.Up && index > 0)
        this.selectedWbsHierarchy = this.allWbsHierarchies[index - 1];
      else if (event.menuItem === MoreKeys.Down && index + 1 < this.allWbsHierarchies.length)
        this.selectedWbsHierarchy = this.allWbsHierarchies[index + 1];
    }
  }

  deleteSucceeded(wbsHierarchy: WbsHierarchy) {
      let index = this.allWbsHierarchies.indexOf(wbsHierarchy);
      this.allWbsHierarchies.remove(wbsHierarchy);
      this.allWbsHierarchies = [...this.allWbsHierarchies];
      if (index >= this.allWbsHierarchies.length)
          index = this.allWbsHierarchies.length - 1;

      this.selectedWbsHierarchy = index >= 0 ? this.allWbsHierarchies[index] : undefined;

      this.wbsLoadSave.clearDeletedWbsHierarchy();
  }

  deleteFailed(wbsHierarchy: WbsHierarchy, error: any) {
      console.log("delete failed on " + wbsHierarchy.id + ":  " + JSON.stringify(error));
      this.wbsLoadSave.clearDeleteWbsHierarchyFailed();
  }

  createColumnInfos() {
      this.wbsHierarchyColumnInfos = [
        this.createColumnInfo(FieldPath.nameof<WbsHierarchy>("name"), this.translate("wbsHierarchyHeader.name"), 60, DataType.String),
        this.createColumnInfo(FieldPath.nameof<WbsHierarchy>("createdBy"), this.translate("wbsHierarchyHeader.createdBy"), 60, DataType.String),
        this.createColumnInfo(FieldPath.nameof<WbsHierarchy>("lastModified"), this.translate("wbsHierarchyHeader.dateModified"), 30, DataType.Date),
        this.createColumnInfo(FieldPath.nameof<WbsHierarchy>("isOnline"), this.translate("wbsHierarchyHeader.isOnline"), 10, DataType.Boolean),
      ];

      this.activateColumnFieldName = FieldPath.nameof<WbsHierarchy>("isOnline");

      this.initialSortFieldName = this.wbsHierarchyColumnInfos[0].fieldName;
  }

  private createColumnInfo(
      fieldName: string,
      label: string,
      width: number,
      dataType: DataType,
      maxLength?: number
  ): SimpleColumnInfo {
      const align = dataType === DataType.Number ? "right" : "left";
      const columnInfo = new SimpleColumnInfo(fieldName, label, dataType, width, align);

      columnInfo.label = label;
      columnInfo.maxLengthOrValue = maxLength;
      return columnInfo;
  }

  navigateTo(path: string) {
    this.router.navigate([path]);
  }

  onRowClick(event: {row: WbsHierarchy, textInputFieldName: string} ) {
      this.selectedWbsHierarchy = event.row;
      this.navigateTo("wbs/edit/" + this.selectedWbsHierarchy.id);
  }

  onNonRowClick() {
    this.selectedWbsHierarchy = undefined;
  }

  createWbsHierarchy() {
    this.navigateTo("wbs/create");
  }

  setBreadcrumbs() {
      this.breadcrumbItems.clear();
      this.breadcrumbItems.push(
          BreadcrumbItem.createRouteItem(this.translation.translate("wbsHierarchies.breadcrumbTitle"), "/libraries/system-tables")
      );
      this.breadcrumbItems.push(
          BreadcrumbItem.createLabelItem(this.translation.translate("wbsHierarchies.breadcrumbTableName"))
      );
  }

  disableTableCreateButton(isErrorExists: boolean) {
    if (isErrorExists) {
      this.disableCreateButton = true;
    } else if (!isErrorExists) {
      this.disableCreateButton = false;
    }
  }
  
  //To display popup
  showDeletePopup(wbsHierarchy: WbsHierarchy) {
    this.showDeleteConfirmModalData();
  }

  deleteWbsConfirmOk() {
    if (this.wbsHierarchyToDelete) {
      this.wbsLoadSave.deleteWbsHierarchy(this.wbsHierarchyToDelete.id);
    }
  }

  promptForDelete(wbsHierarchy: WbsHierarchy) {
    this.costLibraryService.checkWbsTypeIsInUse(wbsHierarchy.id).subscribe((inUse) => {
      if (inUse) {
        this.showCantDeleteModal();
      } else {
        this.showDeletePopup(wbsHierarchy);
      }
    },
    (error) => {
      // handle errors - show snackbar
      if(error)
      this.showSnackbar(this.translation.translate('errorMessageForServiceFailures.delete'), SnackbarEntryMessageType.Error);
    });
  }
  
  deleteWbsConfirmCancel() {
    this.wbsHierarchyToDelete = undefined;
  }

  showOkModal(modal: BsSimpleModalComponent, titleKey: string, paragraphKey:  string) {
    if (modal) {
      const data = new BaseModalData();
      data.modalClass = 'modal-lg';
      data.width = '560px';

      data.title = this.translation.translate("libraries.systemLevelTables.modalPopup." + titleKey);
      data.paragraphs = [this.translation.translate("libraries.systemLevelTables.modalPopup." + paragraphKey)];

      data.okText = this.translation.translate('ok');

      modal.init(data);
      modal.show();
    }
  }
  
  
  showCantDeleteModal() {
    this.showOkModal(this.wbsTypeCantDeleteModal, "cantDeleteWbsTitle", "cantDeleteWbsDescription");
  }

  showCantDeleteDefaultWbsTypeModal() {
    this.showOkModal(this.wbsTypeCantDeleteModal, "cantDeleteDefaultWbsTypeTitle", "cantDeleteDefaultWbsTypeDescription");
  }

  showCantChangeOnlineModal() {
    this.showOkModal(this.wbsTypeCantChangeOnlineModal, "cantChangeWbsOfflineTitle", "cantChangeWbsOfflineDescription");
  }
  
  
  showDeleteConfirmModalData() {
    if (this.wbsTypeDeleteConfirmModal) {
      const data = new ConfirmModalData();
      data.width = '500px';

      data.title = this.translation.translate('libraries.systemLevelTables.modalPopup.deleteWbsConfirmationTitle');
      data.paragraphs = [
        this.translation.translate('libraries.systemLevelTables.modalPopup.deleteWbsConfirmationDescription'),
      ];

      const keywordToType = this.translation.translate("libraries.systemLevelTables.modalPopup.keywordToType");
      data.confirmText = keywordToType;
      data.inputLabel = this.translation.translate('libraries.systemLevelTables.modalPopup.deleteText', {
        keywordToType: keywordToType
      });

      data.cancelText = this.translation.translate('cancel');
      data.okText = this.translation.translate('ok');

      data.validatorBlur = (logic): boolean => {
        logic.value = logic.value.trim();
        return true;
      };

      this.wbsTypeDeleteConfirmModal.init(data);
      this.wbsTypeDeleteConfirmModal.show();
    }
  }
  
  // Snackbar stuff
  public showSnackbar(
    messageId: string,
    messageType = SnackbarEntryMessageType.Success,
    actionType = SnackbarEntryActionType.None
  ) {
    this.snackbarService.show(WbsHierarchyTableComponent.constRouter, messageType, messageId, actionType);
  }

}
