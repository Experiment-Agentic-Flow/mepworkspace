import { Component, OnInit, Output, EventEmitter, OnDestroy, Input, ViewChild } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { SystemwbsesFacade } from '@hcworkspace/ecui/cost-library/data-access';
import { takeUntil, filter } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { Router } from '@angular/router';
import { WbsTypeClients, WbsTypeDto } from '@hcworkspace/ecui/work-breakdown-structures/data-access';
import { EstimateService, MEPEstimateDto, EstimateItemService, EstimateTotalsService} from '@hcworkspace/ecui/estimates/data-access';
import { FieldPath, TrackableChange, TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import { DropdownItem } from 'libs/ecui/ui-common/src/lib/components/bs-dropdown/base-dropdown/base-dropdown';
import { BsConfirmModalComponent, ConfirmModalData } from 'libs/ecui/ui-common/src/lib/components/modals/bs-confirm-modal.component/bs-confirm-modal.component';
import { SnackbarService } from 'libs/ecui/ui-common/src/lib/components/snackbar/snackbar.service';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from 'libs/ecui/ui-common/src/lib/components/snackbar/snackbar-entry';
import { MoreKeys } from 'libs/ecui/ui-common/src/lib/components/more-menu/more-menu.component';
import { KeyboardEventKey } from 'libs/ecui/ui-common/src/lib/components/common/keyboard';
//import { Estimate, EstimateDataAccess, EstimateItem } from '@hcworkspace/ecui/estimates/feature';
import { ChangeMethod } from '@hcworkspace/ecui/ui-common';
import { Estimate } from '../../../../data/Estimate';
import { EstimateDataAccess } from '../../../../services/EstimateDataAccess';
import { EstimateItem } from '../../../../data/EstimateItem';
import { EstimateChangeHelper } from '../../helpers/EstimateChangeHelper';

@Component({
  selector: 'twineworkspace-estimate-wbs',
  templateUrl: './estimate-wbs.component.html',
  styleUrls: ['./estimate-wbs.component.scss']
})
export class EstimateWbsComponent implements OnInit, OnDestroy {
  moreItems: DropdownItem[] = [];
  wbsTypesOfEstimate: WbsTypeDto[] = [];
  wbsTypesOfAllEstimates: WbsTypeDto[] = [];
  estimateWbsType: WbsTypeDto;
  wbsInUseEstimateId: string;
  deleteLowestWbsTypeId: string;

  @Input() set estimate(value: Estimate) {
    if (this._estimate && value) {
      // Filter WTs for new estimate
      this.wbsTypesOfEstimate = this.wbsTypesOfAllEstimates.filter(wbs => wbs.clientId === value.id);
    }
    this._estimate = value;
  }
  get estimate() { return this._estimate; }
  private _estimate: Estimate;

  @Input() mepEstimate: MEPEstimateDto;
  @Output() createPanelView = new EventEmitter<{caller: string, wbsType: WbsTypeClients}>();
  @Output() openWbsItems = new EventEmitter<string>();
  @ViewChild('confirmDeleteModal') confirmDeleteModal: BsConfirmModalComponent;

  private unsubscribe = new Subject<void>();
  private translationLanguageChanged: TranslationLanguageChanged;
  
  constructor(
    private translation: TranslocoService,
    private systemWbsesFacade: SystemwbsesFacade,
    private readonly _snackbarService: SnackbarService,
    private router: Router,
    private changeHelper: EstimateChangeHelper,
    private estimateService: EstimateService,
    private estimateItemsService: EstimateItemService,
    private estimateTotalsService: EstimateTotalsService
  ) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    this.languageChanged();
  }

  languageChanged() {
    this.loadMoreMenu();
    this.changeHelper.languageChanged();
  }  

  ngOnInit() {
    this.systemWbsesFacade.loadAllSystemWbses();
    this.systemWbsesFacade.allSystemWbses$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
      if (data) {
        this.wbsTypesOfAllEstimates = data.filter(wt => wt.wbsTypeClient === WbsTypeClients.estimate);
        if (this.estimate) {
          this.wbsTypesOfEstimate = this.wbsTypesOfAllEstimates.filter(wbs => wbs.clientId === this.estimate.id);
        }

        // Commented out for US MEPTW-2346
        /* Add project's estimate wbses
        if (this.estimate.projectId) {
          this.estimateService.get().subscribe((data: MEPEstimateDto[]) => {
            data.forEach(me => {
              if (me.projectId === this.estimate.projectId) {
                estimateWbses.forEach(ew => {
                  if (ew.clientId === me.id && !this.allEstimateWbsTypes.any(wt => wt.id === ew.id)) {
                    this.allEstimateWbsTypes.push(ew);
                  }
                });
              }
            })
          });
        }*/
      }
    });

    this.systemWbsesFacade.deletedWbsType$.pipe(takeUntil(this.unsubscribe)).subscribe((id: string) => {
      if (id) {
        this.showSnackbar(
          this.translation.translate('libraries.systemLevelTables.snackBar.successfullyDeleted'),
          SnackbarEntryActionType.None
        );
      }

      this.systemWbsesFacade.clearDeletedWbsType();
    });
  }

  notifyOpenWbsItems(wbsType: WbsTypeDto) {
    this.openWbsItems.emit(wbsType.rootWorkBreakDownTypeId);
  }

  onOpenSidePanel() {
    this.systemWbsesFacade.clearSelectedWbsTypes();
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

  moreClicked(key: string, wbsType: WbsTypeDto) {
    if (key === MoreKeys.Delete) {
      this.checkWbsTypeIsInUse(wbsType);
    }
  }

  public showSnackbar(
    messageId: string,
    actionType: SnackbarEntryActionType,
    messageType = SnackbarEntryMessageType.Success
  ) {
    this._snackbarService.show('WBS Type', messageType, messageId, actionType);
  }

  navigateToWBSPage(id: string) {
    this.systemWbsesFacade.clearSelectedWbsTypes();
    this.router.navigate([`/wbs/${id}`]);

    //this is how to open in a new tab:
    //const url = this.router.serializeUrl(this.router.createUrlTree([`/wbs/${id}`]));
    //window.open(url);
  }

  onKeyUpNavigateToWBSPage(event: KeyboardEvent, id: string) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.navigateToWBSPage(id);
    }
  }

  private checkWbsTypeIsInUse(wbsType: WbsTypeDto) {
    this.estimateWbsType = wbsType;
    const estimate = this.estimate;
    const wbsHierarchies = estimate.wbsHierarchies.getAll();
    const estimateItems = estimate.estimateItems.getAll();
    const hier = wbsHierarchies.mustFind(wh => wh.id === wbsType.id);
    const wbsTypes = hier.wbsTypes;
    this.deleteLowestWbsTypeId = wbsTypes.last().id;
    let numberOfItems = 0;

    wbsTypes.forEach(wt => {
      estimateItems.filter(ei => {
        if (ei.wbsItemsByCode[wt.code] !== undefined && ei.wbsItemsByCode[wt.code] !== wt.unassignedWbsItem){
          // In use
          numberOfItems++;
        }
      });
    });

    if (numberOfItems > 0) {
      this.onPromptDelete(true);
    } else {
      this.onPromptDelete(false);
    }
  }

  onPromptDelete(inUse: boolean) {
    const data = new ConfirmModalData();
    data.width = '460px';
    data.title = this.translation.translate('wbs.estimateWbs.deletePromptTitle');

    if (inUse) {
      data.paragraphs = [this.translation.translate('wbs.estimateWbs.deleteAndUpdateConfirmationDescription')];
    } else {
      data.paragraphs = [
        this.translation.translate('wbs.estimateWbs.deletePromptDescription', { name: this.estimateWbsType.name })
      ];
    }

    data.cancelText = this.translation.translate('cancel');
    data.okText = this.translation.translate('delete');
    data.confirmText = '';

    this.confirmDeleteModal.init(data);
    this.confirmDeleteModal.show();
  }

  confirmDeleteOk() {
    const estimateDataAccess: EstimateDataAccess = new EstimateDataAccess(
      this.estimateService,
      this.estimateItemsService,
      this.mepEstimate,
      this.estimate,
      this.estimateTotalsService
    );
    this.wbsTypeWasDeleted(this.estimate, this.deleteLowestWbsTypeId, estimateDataAccess);
    this.systemWbsesFacade.deleteWbsType(this.estimateWbsType.id);
  }

  wbsTypeWasDeleted(estimate: Estimate, wbsTypeId: string, estimateDataAccess: EstimateDataAccess) {
    let wbsType = estimate.wbsTypes.getById(wbsTypeId);

    if (wbsType) {
      let wbsFieldName = EstimateItem.composeWbsItemFieldName(wbsType);

      estimateDataAccess.batchUpdateBegin();
      try {
            estimate.estimateItems.forEach(ei => {
                let wbsItem = ei.getFieldValue(wbsFieldName);
                if (wbsItem && wbsItem !== wbsType.unassignedWbsItem) {
                    if (wbsType.wbsHierarchy && wbsType.wbsHierarchy.wbsTypes) {
                        let wbsTypeBottom = wbsType.wbsHierarchy.wbsTypes.last();
                        if (wbsTypeBottom)
                            wbsType = wbsTypeBottom;
                    }

                    let trackableChangeUpdate = ei.assignWbsItemByWbsTypeCode(wbsItem.wbsType.code, undefined);
                    trackableChangeUpdate.changeMethod = ChangeMethod.ReferencedItemDeleted;
                    estimateDataAccess.updateItem(ei.typeId, ei, trackableChangeUpdate.baseChangeFieldName, trackableChangeUpdate, ChangeMethod.ReferencedItemDeleted);
                    this.trackableChangeHappened(trackableChangeUpdate);
                }
            });
        } catch {
            this.showSnackbar(
            this.translation.translate("wbs.itemRowHeader.wbsItemDeleteEstimateItemUpdateFailed"),
            SnackbarEntryActionType.None,
            SnackbarEntryMessageType.Error
            );
      } finally {
          estimateDataAccess.batchUpdateEnd();

          wbsType = estimate.wbsTypes.getById(wbsTypeId);
          if (wbsType && wbsType.wbsHierarchy && wbsType.wbsHierarchy.wbsTypes)
              wbsType = wbsType.wbsHierarchy.wbsTypes.last();
    
          if (wbsType) {
              wbsType.wbsItems.forEach(wi => this.wbsItemRemoveChildren(estimate, wi.id));
          }

          wbsType = estimate.wbsTypes.getById(wbsTypeId);
          if (wbsType && wbsType.wbsHierarchy && wbsType.wbsHierarchy.wbsTypes) {
              wbsType.wbsHierarchy.wbsTypes.forEach(wt => estimate.wbsTypes.removeById(wt.id));
              estimate.wbsHierarchies.removeById(wbsType.wbsHierarchy.id);
          }
      }
    }
  }

  wbsItemRemoveChildren(estimate: Estimate, wbsItemId: string) {
    //let wbsItem = estimate.wbsItems.getById(wbsItemId);
    let allWbsItems = estimate.wbsItems.getAll();
    let removedItems = [];
    allWbsItems.forEach(wi => {
      if (wi.parentWbsItemId == wbsItemId) {
          removedItems.push(wi)
          estimate.wbsItems.removeById(wi.id);
      }
    });

    removedItems.forEach(wi => { 
        this.wbsItemRemoveChildren(estimate, wi.id);
    });
  }

  trackableChangeHappened(change: TrackableChange) {
    if (change) {
      const cm = this.changeHelper.toChangeModel(localStorage.getItem('userId'), localStorage.getItem('userName'), change);
      this.changeHelper.receiveChange(cm);
    }
  }  

}
