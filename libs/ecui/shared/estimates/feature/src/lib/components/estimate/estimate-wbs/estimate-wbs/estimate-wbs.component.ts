import { Component, OnInit, Output, EventEmitter, OnDestroy, Input, ViewChild } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { SystemwbsesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { takeUntil, filter } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { Router } from '@angular/router';
import { WbsTypeClients, WbsTypeDto } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { ChangeType, FieldPath, TrackableChange, TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import { DropdownItem } from 'libs/ecui/ui-common/src/lib/components/bs-dropdown/base-dropdown/base-dropdown';
import { BsConfirmModalComponent, ConfirmModalData } from 'libs/ecui/ui-common/src/lib/components/modals/bs-confirm-modal.component/bs-confirm-modal.component';
import { SnackbarService } from 'libs/ecui/ui-common/src/lib/components/snackbar/snackbar.service';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from 'libs/ecui/ui-common/src/lib/components/snackbar/snackbar-entry';
import { MoreKeys } from 'libs/ecui/ui-common/src/lib/components/more-menu/more-menu.component';
import { KeyboardEventKey } from 'libs/ecui/ui-common/src/lib/components/common/keyboard';
import { ChangeMethod } from '@hcworkspace/ecui/ui-common';
import { Estimate } from '../../../../data/Estimate';
import { EstimateDataAccess } from '../../../../services/EstimateDataAccess';
import { WbsHierarchy } from '../../../../data/WbsHierarchy';
import { WbsType } from '../../../../data/WbsType';
import { EstimateChangeHelper } from '../../helpers/EstimateChangeHelper';
import { WbsTypeNotifier, WbsHierarchyNotifier } from "@hcworkspace/ecui/shared/work-breakdown-structures/feature";

@Component({
  selector: 'twineworkspace-estimate-wbs',
  templateUrl: './estimate-wbs.component.html',
  styleUrls: ['./estimate-wbs.component.scss']
})
export class EstimateWbsComponent implements OnInit, OnDestroy {
  moreItems: DropdownItem[] = [];
  @Input() wbsHierarchies: WbsHierarchy[] = [];
  wbsHierarchyToDelete: WbsHierarchy;
  wbsInUseEstimateId: string;
  deleteLowestWbsTypeId: string;

  @Input() set estimate(value: Estimate) {
    this._estimate = value;
    //if (this._estimate)
    //    this.wbsHierarchies = this.getEstimateHierarchies(this._estimate);      
    }
    
  get estimate() { return this._estimate; }
  private _estimate: Estimate;

  @Input() estimateDataAccess: EstimateDataAccess;
  

  @Output() createPanelView = new EventEmitter<{caller: string, wbsType: WbsTypeClients}>();
  @Output() openWbsItems = new EventEmitter<{wbsTypeId: string, caller: string}>();
  @ViewChild('confirmDeleteModal') confirmDeleteModal: BsConfirmModalComponent;

  private unsubscribe = new Subject<void>();
  private translationLanguageChanged: TranslationLanguageChanged;
  
  constructor(
    private translation: TranslocoService,
    private systemWbsesFacade: SystemwbsesFacade,
    private readonly _snackbarService: SnackbarService,
    private router: Router,
    private changeHelper: EstimateChangeHelper,
    private wbsTypeNotifier: WbsTypeNotifier,
    private wbsHierarchyNotifier: WbsHierarchyNotifier    
  ) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    this.languageChanged();
  }

  languageChanged() {
    this.loadMoreMenu();
    this.changeHelper.languageChanged();
  }  

  ngOnInit() {
    // this.systemWbsesFacade.loadAllSystemWbses();
    // this.systemWbsesFacade.allSystemWbses$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
    //   if (data) {
    //     this.wbsTypesOfAllEstimates = data.filter(wt => wt.wbsTypeClient === WbsTypeClients.estimate);
    //     if (this.estimate) {
    //       this.wbsTypesOfEstimate = wbsTypesOfAllEstimates.filter(wbs => wbs.clientId === this.estimate.id);
    //     }

    //     // Commented out for US MEPTW-2346
    //     /* Add project's estimate wbses
    //     if (this.estimate.projectId) {
    //       this.estimateService.get().subscribe((data: MEPEstimateDto[]) => {
    //         data.forEach(me => {
    //           if (me.projectId === this.estimate.projectId) {
    //             estimateWbses.forEach(ew => {
    //               if (ew.clientId === me.id && !this.allEstimateWbsTypes.any(wt => wt.id === ew.id)) {
    //                 this.allEstimateWbsTypes.push(ew);
    //               }
    //             });
    //           }
    //         })
    //       });
    //     }*/
    //   }
    // });

    this.systemWbsesFacade.getUpdated$
    .pipe(
      filter((updatedWbsType) => !!updatedWbsType),
      takeUntil(this.unsubscribe)
    )
    .subscribe((updatedWbsType) => {
      let wbsTypeId = updatedWbsType.id;
      let oldWbsName = "";
      let newWbsName = "";
      this.estimate.wbsHierarchies.forEach((wbsHierarchy) => {
        if (wbsHierarchy.id === updatedWbsType.id) { // Wbs type header name update
          oldWbsName = wbsHierarchy.name;
          newWbsName = updatedWbsType.name;
          
          wbsHierarchy.name = updatedWbsType.name;
        } else if (
          updatedWbsType.parentWorkBreakDownTypeId &&
          updatedWbsType.rootWorkBreakDownTypeId === wbsHierarchy.id // Wbs hierarchy's Wbs type name update
        ) {
          wbsHierarchy.wbsTypes.forEach((wbsType) => {
            if (wbsType.id === updatedWbsType.id) {
              oldWbsName = wbsType.name;
              newWbsName = updatedWbsType.name;
    
              wbsType.name = updatedWbsType.name;
            }
          });
        }
      });

      this.wbsTypeNotifier.itemsUpdated.emit({ wbsTypeId: wbsTypeId, changeType: ChangeType.Update,  fieldName: WbsType.nameof("name"), oldValue: oldWbsName, newValue: newWbsName});
    });

    this.systemWbsesFacade.deletedWbsType$.pipe(takeUntil(this.unsubscribe)).subscribe((id: string) => {
      if (id) {
	      this.wbsHierarchyWasDeleted(this.estimate, this.wbsHierarchyToDelete, this.estimateDataAccess);
        //this.wbsHierarchies = this.getEstimateHierarchies(this._estimate); 
        this.showSnackbar(this.translation.translate('libraries.systemLevelTables.snackBar.successfullyDeleted'));
      }

      this.systemWbsesFacade.clearDeletedWbsType();
    });
  }

  notifyOpenWbsItems(wbsHierarchy: WbsHierarchy) {
    this.openWbsItems.emit({wbsTypeId: wbsHierarchy.id, caller: 'estimate-wbs'});
  }

  onOpenSidePanel() {
    //this.systemWbsesFacade.clearSelectedWbsTypes();
    this.createPanelView.emit({caller: 'estimate-wbs', wbsType: WbsTypeClients.estimate});
  }

  loadMoreMenu() {
    this.moreItems.clear();

    const moreMenuItems = new DropdownItem(this.translation.translate('delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreItems.push(moreMenuItems);
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  moreClicked(key: string, wbsHierarchy: WbsHierarchy) {
    if (key === MoreKeys.Delete &&  wbsHierarchy) {
      const inUse = this.checkWbsHierarchyIsInUse(wbsHierarchy);
      
      this.wbsHierarchyToDelete = wbsHierarchy;
      this.deleteLowestWbsTypeId = wbsHierarchy.wbsTypes.last().id;

      this.onPromptDelete(inUse);
    }
  }

  public showSnackbar(
    messageId: string,
    messageType = SnackbarEntryMessageType.Success,
    actionType = SnackbarEntryActionType.None
  ) {
    this._snackbarService.show('WBS Type', messageType, messageId, actionType);
  }

  private checkWbsHierarchyIsInUse(wbsHierarchy: WbsHierarchy): boolean {
    const lowestWbsTypeCode = wbsHierarchy.wbsTypes.last().code
    const estimateItems = this.estimate.estimateItems.getAll();

    const inUse = estimateItems.any(ei => ei.wbsItemsByCode[lowestWbsTypeCode] && ! ei.wbsItemsByCode[lowestWbsTypeCode].isUnassignedWbsItem);

    return inUse;
  }

  onPromptDelete(inUse: boolean) {
    const data = new ConfirmModalData();
    data.width = '460px';
    data.title = this.translation.translate('wbs.estimateWbs.deletePromptTitle');

    if (inUse) {
      data.paragraphs = [this.translation.translate('wbs.estimateWbs.deleteAndUpdateConfirmationDescription')];
    } else {
      data.paragraphs = [
        this.translation.translate('wbs.estimateWbs.deletePromptDescription', { name: this.wbsHierarchyToDelete.name })
      ];
    }

    data.cancelText = this.translation.translate('cancel');
    data.okText = this.translation.translate('delete');
    data.confirmText = '';

    this.confirmDeleteModal.init(data);
    this.confirmDeleteModal.show();
  }

  confirmDeleteOk() {
    const idToDelete = this.wbsHierarchyToDelete.id;
    this.systemWbsesFacade.deleteWbsType(idToDelete);
  }

  wbsHierarchyWasDeleted(estimate: Estimate, wbsHierarchy: WbsHierarchy, estimateDataAccess: EstimateDataAccess) {
      let wbsTypeCodeBottom = wbsHierarchy.wbsTypes.last().code;

      try {
          estimateDataAccess.batchUpdateBegin();
          estimate.estimateItems.forEach(ei => {
              let wbsItem = ei.wbsItemsByCode[wbsTypeCodeBottom];
              if (wbsItem && ! wbsItem.isUnassignedWbsItem) {
                  let trackableChangeUpdate = ei.assignWbsItemByWbsTypeCode(wbsItem.wbsType.code, wbsItem.wbsType.unassignedWbsItem);
                  trackableChangeUpdate.changeMethod = ChangeMethod.ReferencedItemDeleted;
                  estimateDataAccess.updateItem(ei.typeId, ei, trackableChangeUpdate.baseChangeFieldName, trackableChangeUpdate, ChangeMethod.ReferencedItemDeleted);
                  this.trackableChangeHappened(trackableChangeUpdate);
              }
          });
      } catch {
          this.showSnackbar(this.translation.translate("wbs.itemRowHeader.wbsItemDeleteEstimateItemUpdateFailed"), SnackbarEntryMessageType.Error);
      } finally {
          estimateDataAccess.batchUpdateEnd();

          try {
            estimateDataAccess.batchUpdateBegin();
            wbsHierarchy.wbsTypes.forEach(wt => {
                wt.wbsItems.forEach(wi => {
                  estimateDataAccess.deleteItem(wi.typeId, wi, ChangeMethod.ReferencedItemDeleted);
                });
            });

          } catch {
                // this.showSnackbar(
                // this.translation.translate("wbs.itemRowHeader.wbsItemDeleteWbsItemUpdateFailed"),
                // SnackbarEntryMessageType.Error
                // );
          } finally {
              estimateDataAccess.batchUpdateEnd();

              wbsHierarchy.wbsTypes.forEach(wt => {
                estimate.wbsTypes.removeById(wt.id);
                this.wbsTypeNotifier.itemsUpdated.emit({wbsTypeId: wt.id, changeType: ChangeType.Delete})
              });

              estimate.wbsHierarchies.removeById(wbsHierarchy.id);
              this.wbsHierarchyNotifier.itemsUpdated.emit({wbsHierarchyId: wbsHierarchy.id, changeType: ChangeType.Delete})
          }
      }
  }

  trackableChangeHappened(change: TrackableChange) {
    if (change) {
      const cm = this.changeHelper.toChangeModel(localStorage.getItem('userId'), localStorage.getItem('userName'), change);
      this.changeHelper.receiveChange(cm);
    }
  }  

}
