import {
  BaseModalData,
  ModalAdapter,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  SnackbarService,
    ViewState,
    ViewTableRowsChangedReason,
  } from '@hcworkspace/ecui/ui-common';
  import {
    TrackableChangeAddRecord,
    UndoRedoStack
  } from '@hcworkspace/ecui/utils-common';
  import {
    ChangeMethod,
    ChangeType,
  } from '@hcworkspace/ecui/utils-common-model';
import { ViewRow } from '@hcworkspace/ecui/ui-common';
import {
  EstimateItem,
  EstimateItemParentFooter,
  EstimateItemParentHeader,
} from '../../../data/EstimateItem';
import { EstimateViewRecManager } from '../../../data/EstimateViewRecManager';
import { Estimate } from '../../../data/Estimate';
import { EstimateDataSource } from '../../../data/EstimateDataSource';
import { WbsHierarchy as WbsHierarchyForService,  WbsItemDto, WbsLoadSaveService, WbsTypeClients, WbsHierarchyDto } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsHierarchy, WbsItem } from '../../../data/wbs-hierarchy-type-item';
import { Guid } from 'guid-typescript';
import { HttpErrorResponse } from '@angular/common/http';
import { Transition } from '../view/transition';
import { TranslocoService } from '@jsverse/transloco';
import { ModalAdapterIds } from '../modal-adapter-ids';

// Here we begin extracting estimateItem clipboard code from EstimateItemsSpreadsheetRowCellCommandExecuter,
// specifically for handling paste with the addition of pasting from a different estimate 

export class EstimateItemsClipboard {
  copySourceWbsHierarchies: CopySourceWbsHierarchy[] = [];
  estimateViewRecManager: EstimateViewRecManager;

  constructor (
      private readonly wbsLoadSave: WbsLoadSaveService,
      private readonly transition: Transition,
      private readonly viewState: ViewState, 
      private readonly undoRedoStack: UndoRedoStack,
      private readonly translation: TranslocoService,
      private readonly snackbarService: SnackbarService,
      private readonly modalAdapters: ModalAdapter[]
  ) {
    this.estimateViewRecManager = viewState.viewRecManager as EstimateViewRecManager;
  }

  showSnackbar(message: string, messageType = SnackbarEntryMessageType.Success, actionType = SnackbarEntryActionType.None) {
    this.snackbarService.show("twineworkspace-estimates", messageType, message, actionType);
  }

  showSnackbarHttpError(key: string, error: HttpErrorResponse) {
    let message = this.translation.translate(key);
    if (error.status) {
      message += ` ( ${error.status} ${error.statusText})`;
    }
  
    this.showSnackbar(message, SnackbarEntryMessageType.Error);
  }

  batchAddCompleted(count: number) {
    const message = this.translation.translate<string>("estimates.snackbar.estimateItemAddedSuccess", { value: count });        
    this.showSnackbar(message);
  }

  pasteEstimateItems(estimateDest: Estimate, estimateSource: Estimate, clipboardEstimateItems: EstimateItem[], isRowCut: boolean) {
    const copyFromOtherEstimate = (estimateSource && estimateDest && estimateSource.id !== estimateDest.id);

    if (!copyFromOtherEstimate) {
      const estimateItems = this.prepareItemsToPaste(estimateDest, clipboardEstimateItems, this.copySourceWbsHierarchies, isRowCut, undefined, false);
      this.addPastedItemsToEstimate(estimateDest, estimateItems, this.viewState);
    } else {
      let estSourceWbsHierarchies = estimateSource.wbsHierarchies.filter((wh) => wh.wbsTypeClient === WbsTypeClients.estimate && wh.clientId === estimateSource.id);
      let estDestWbsHierarchies = estimateDest.wbsHierarchies.filter((wh) => wh.wbsTypeClient === WbsTypeClients.estimate && wh.clientId === estimateDest.id);
      //let nonEstDestWbsHierarchies = estimateDest.wbsHierarchies.filter((wh) => wh.wbsTypeClient !== WbsTypeClients.estimate);
  
      this.copySourceWbsHierarchies = this.getCopySourceWbsHierarchies(estimateSource, estimateDest, estSourceWbsHierarchies, estDestWbsHierarchies, clipboardEstimateItems);

      const createWbsHierarchyDtos = this.getDestWbsHierarchyDtosToCreate(this.copySourceWbsHierarchies, estimateDest, clipboardEstimateItems);

      this.wbsLoadSave.batchAddWbsHierarchies(createWbsHierarchyDtos).subscribe({ 
        next: (resultWbsHierarchyDtos) => {
          if (resultWbsHierarchyDtos.length) {
            const resultWbsHierarchies = resultWbsHierarchyDtos.map((wh) => WbsHierarchyForService.fromDto(wh));
            this.transition.loadNewWbsHierarchies (estimateDest, resultWbsHierarchies, EstimateItem.typeId);
            // re-read these from the estimate (they were updated by loadNewWbsHierarchies)
            estDestWbsHierarchies = estimateDest.wbsHierarchies.filter((wh) => wh.wbsTypeClient === WbsTypeClients.estimate && wh.clientId === estimateDest.id);
            for (const copySourceWbsHierarchy of this.copySourceWbsHierarchies) {
              if (copySourceWbsHierarchy.sourceWbsHierarchy && ! copySourceWbsHierarchy.destWbsHierarchy) {
                copySourceWbsHierarchy.createdDestWbsHierarchy = true;
                copySourceWbsHierarchy.destWbsHierarchy = estDestWbsHierarchies.find((wh) => wh.name === copySourceWbsHierarchy.sourceWbsHierarchy.name && wh.wbsTypeClient === WbsTypeClients.estimate && wh.clientId === estimateDest.id);
              }
            }
          }

          const createWbsItems = this.getDestWbsItemsToCreate(this.copySourceWbsHierarchies, estimateDest);
          const wbsItemDtos = this.getWbsItemsAsDtos(createWbsItems);
          this.wbsLoadSave.batchAddWbsItems(wbsItemDtos).subscribe({ 
            next: (resultWbsItemDtos) => {
              resultWbsItemDtos = resultWbsItemDtos.filter(wi => wi?.id);
              if (resultWbsItemDtos.length) {
                for (const resultWbsItemDto of resultWbsItemDtos) {
                  const createWbsItem = createWbsItems.find((cwi) => cwi.id === resultWbsItemDto.id);
                  if (createWbsItem) {
                    estimateDest.wbsItems.add(createWbsItem);
                    createWbsItem.wbsType.wbsItems.add(createWbsItem);
                  }
                }
                
                this.connectUnassignedItemsToExistingDestEstItems(estimateDest, this.copySourceWbsHierarchies);

                this.loadDestWbsItemConnections(this.copySourceWbsHierarchies);
              }

              const estimateItems = this.prepareItemsToPaste(estimateDest, clipboardEstimateItems, this.copySourceWbsHierarchies, isRowCut, undefined, false);
              this.addPastedItemsToEstimate(estimateDest, estimateItems, this.viewState);

              const misaligned = this.copySourceWbsHierarchies.filter((c) => c.misalignedLevels);
              if (misaligned.length) {
                const wbsHierachyNames = misaligned.map((c) => c.sourceWbsHierarchy.name);
                this.showCantCopyAllWbsHierarchiesModifyModal(wbsHierachyNames);
              }
            }, 
            error: (error: HttpErrorResponse) => {
              this.showSnackbarHttpError('spreadsheet.clipboardErrors.estSpecificWbsCreationFailedOnPaste', error);
            }
          });            

        }, 
        error: (error: HttpErrorResponse) => {
          this.showSnackbarHttpError('spreadsheet.clipboardErrors.estSpecificWbsHierarchyCreationFailedOnPaste', error);
        }
      });          
    }
  }

  // This was moved over from EstimateItemsSpreadsheetRowCellCommandExecuter, with upgrades for cross-estimate pastes via attachCopiedWbsItems()
  public prepareItemsToPaste(estimate: Estimate, clipboardEstimateItems: EstimateItem[], copyWbsHierarchies: CopySourceWbsHierarchy[], isRowCut: boolean, pasteInsertParentItemId: string, copyAssemblyIds?: boolean): EstimateItem[] {
    const createdOn = new Date();
    const estimateItems: EstimateItem[] = [];
    // Entries are EstimateItem or EstimateItemParentHeader only
    const allItems = isRowCut ? clipboardEstimateItems : estimate.estimateItems.getAll();
    const headerMembers: { [id: string]: [EstimateItem, boolean][] } = {};

    // MEPTW-2606: Clone assembly full or partial
    // 1. Find assembly headers and members
    const headers = clipboardEstimateItems.filter((ei) => ei.isAssemblyHeader) as EstimateItemParentHeader[];
    const members = clipboardEstimateItems.filter((ei) => ei.isAssemblyMember);

    // 2. Find headers' members from estimate, but keep headers in clipboard
    headers.forEach((header) => {
      const array: [EstimateItem, boolean][] = [];
      allItems
        .filter((ei) => ei.isAssemblyMember && ei.parentItemId === header.id)
        .forEach((ei) => array.push([ei, false]));
      headerMembers[header.id] = array;
    });

    // 3. Mark headers' members and remove them from clipboard
    members.forEach((member) => {
      const array = headerMembers[member.parentItemId];
      if (array) {
        const pair = array.find((item) => item[0].id === member.id);
        if (pair) {
          pair[1] = true;
        }
        clipboardEstimateItems.remove(member);
      }
    });

    // 4. Add headers and the rest, but sort them by order first
    clipboardEstimateItems
      .sort((a, b) => a.order - b.order)
      .forEach((entity: EstimateItem) => {
        if (entity.isAssemblyMember) {
          const member = entity.clone();
          this.attachCopiedWbsItems(member, entity, copyWbsHierarchies);

          if (!isRowCut) {
            member.createdOn = createdOn;
            member.lastModifiedOn = createdOn;
          }

          // MEPTW-2606: Detach assembly member
          const parent = estimate.estimateItems.getById(member.parentItemId);
          if (parent) {
            if (parent.childItems) {
              parent.childItems.remove(member);
            }
            member.parentItems.remove(parent);
          }
          if (copyAssemblyIds === true) {
            member.assemblyHeaderId = entity.assemblyHeaderId;
            member.assemblyMemberId = entity.assemblyMemberId;
            member.parentItemId = pasteInsertParentItemId;
          }
          else {
            member.assemblyHeaderId = undefined;
            member.assemblyMemberId = undefined;
            member.parentItemId = undefined;
          }

          member.afterIdsLoaded();

          this.addItemToList(
            member,
            estimateItems,
            estimate,
            isRowCut
          );
        } else if (entity.isAssemblyHeader) {
          const array = headerMembers[entity.id];

          // Add header if it has any members
          if (array.length) {
            const header = headers.mustFind((hdr) => hdr.id === entity.id);
            const assemblyHeaderId = header.assemblyHeaderId;
            const newHeader = header.clone();
            newHeader.id = estimate.getNewRecordId();
            this.attachCopiedWbsItems(newHeader, header, copyWbsHierarchies);

            if (!isRowCut) {
              newHeader.createdOn = createdOn;
              newHeader.lastModifiedOn = createdOn;
            }

            newHeader.assemblyHeaderId = assemblyHeaderId;

            newHeader.afterIdsLoaded();

            this.addItemToList(
              newHeader,
              estimateItems,
              estimate,
              isRowCut
            );

            // Get its marked members; use all if none selected
            let marked = array.filter((item) => item[1] === true).map((item) => item[0]);
            if (marked.length === 0) {
              marked = array.map((item) => item[0]);
            }

            // Add them
            marked.forEach((item) => {
              const newItem = item.clone();
              newItem.id = estimate.getNewRecordId();
              this.attachCopiedWbsItems(newItem, item, copyWbsHierarchies);

              if (!isRowCut) {
                newItem.createdOn = createdOn;
                newItem.lastModifiedOn = createdOn;
              }

              newItem.assemblyMemberId = item.assemblyMemberId;
              newItem.assemblyHeaderId = assemblyHeaderId;
              newItem.parentItemId = newHeader.id;
              newItem.afterIdsLoaded();

              this.addItemToList(
                newItem,
                estimateItems,
                estimate,
                isRowCut
              );
            });

            // Add its footer
            const footer = allItems.find(
              (ei) => ei.isAssemblyFooter && ei.assemblyHeaderId === header.assemblyHeaderId
            );
            if (footer) {
              const newFooter = new EstimateItemParentFooter(estimate, '');
              newHeader.estimateItemParentFooter = newFooter;
              newFooter.estimateItemParentHeader = newHeader;

              newFooter.description = footer.description;
              newFooter.assemblyHeaderId = assemblyHeaderId;
              newFooter.parentItemId = newHeader.id;
              newFooter.afterIdsLoaded();              
              this.addItemToList(newFooter, estimateItems, estimate);
            }
          }
        } else {
          const item = entity.clone();
          this.attachCopiedWbsItems(item, entity, copyWbsHierarchies); 

          if (!isRowCut) {
            item.createdOn = createdOn;
            item.lastModifiedOn = createdOn;
          }

          this.addItemToList(item, estimateItems, estimate);
        }
      });

    return estimateItems;
  }

  private showCantCopyAllWbsHierarchiesModifyModal(wbsHierarchyNames: string[]) {
    const dashWbsHierachyNames = wbsHierarchyNames.map((name) => " - " + name);
    const simpleOkModalAdapter = this.modalAdapters.find((ma) => ma.id === ModalAdapterIds.SimpleModal);           
    const data = new BaseModalData();

    data.modalClass = 'modal-lg';
    data.width = '800px';
    data.title = this.translation.translate('spreadsheet.clipboardErrors.pasteCompletedButWithSomeIssuesTitle');
    data.paragraphs = [ this.translation.translate('spreadsheet.clipboardErrors.estSpecificWbsHierarchySkippedOnPaste'), ...dashWbsHierachyNames];
    data.okText = this.translation.translate('ok');

    simpleOkModalAdapter.init(data);
    simpleOkModalAdapter.show();
  }

  // get the hierarchies in the format for a service call
  private getWbsItemsAsDtos(wbsItems: WbsItem[]): WbsItemDto[] {
    const wbsItemDtos : WbsItemDto[] = [];
    wbsItems.forEach(wbsItem => {
      //estimateDest.wbsItems.add(wbsItem);

      const wbsItemDto = new WbsItemDto();
      wbsItemDto.id = wbsItem.id;
      wbsItemDto.code = wbsItem.code;
      wbsItemDto.name = wbsItem.name;
      wbsItemDto.keyQuantityType = wbsItem.keyQuantityType;
      wbsItemDto.unit = wbsItem.unit;
      wbsItemDto.parentWorkBreakDownId = wbsItem.parentWorkBreakDownId;
      wbsItemDto.workBreakDownTypeId = wbsItem.workBreakDownTypeId;
      wbsItemDto.rootWorkBreakDownTypeId = wbsItem.wbsType.wbsHierarchy.id;
      wbsItemDtos.push(wbsItemDto);
    });

    return wbsItemDtos;
  }

  private getCopySourceWbsHierarchies(estimateSource: Estimate, estimateDest: Estimate, estSourceWbsHierarchies: WbsHierarchy[], estDestWbsHierarchies: WbsHierarchy[], estimateItems: EstimateItem[]): CopySourceWbsHierarchy[] {
    const copySourceWbsHierarchies: CopySourceWbsHierarchy[] = [];
    const sourceHerarchies = estSourceWbsHierarchies.filter((sourceWbsHierarchy) => sourceWbsHierarchy.wbsTypeClient === WbsTypeClients.estimate && sourceWbsHierarchy.clientId === estimateSource.id);
    sourceHerarchies.forEach((sourceWbsHierarchy) => {
      const bottom = sourceWbsHierarchy.wbsTypes.last();
      const itemsUsingWbs = estimateItems.filter((ei) => {
        const wbsItem = ei.wbsItemsByCode[bottom.code];
        return wbsItem != undefined && !wbsItem.isUnassignedWbsItem;
      });
      
      if (itemsUsingWbs.length) {
        let destWbsHierarchy = estDestWbsHierarchies.find((wh) => wh.name === sourceWbsHierarchy.name && wh.wbsTypeClient === WbsTypeClients.estimate && wh.clientId === estimateDest.id);
        const cpy = new CopySourceWbsHierarchy(sourceWbsHierarchy, destWbsHierarchy, itemsUsingWbs);
        copySourceWbsHierarchies.push(cpy);
      }
    });
        
    return copySourceWbsHierarchies;
  }

  private getDestWbsHierarchyDtosToCreate(copySourceWbsHierarchies: CopySourceWbsHierarchy[], estimateDest: Estimate, estimateItems: EstimateItem[]): WbsHierarchyDto[] {
    const createWbsHierarchyDtos: WbsHierarchyDto[] = [];

    for (const copySourceWbsHierarchy of copySourceWbsHierarchies) {
      const sourceWh = copySourceWbsHierarchy.sourceWbsHierarchy;
      if (!copySourceWbsHierarchy.destWbsHierarchy) {
        let destWh = new WbsHierarchyDto();
        destWh.id = Guid.create().toString();
        destWh.name = sourceWh.name;
        destWh.code = sourceWh.code;
        destWh.clientId = estimateDest.id;
        destWh.wbsTypeClient = WbsTypeClients.estimate;
        destWh.isOnline = sourceWh.isOnline;

        destWh.wbsTypes = sourceWh.wbsTypes.map((wt) => { return {id: wt.id, name: wt.name, code: wt.code}});

        createWbsHierarchyDtos.push(destWh);
      }
    }

    return createWbsHierarchyDtos;
  }

  private getDestWbsItemsToCreate(copySourceWbsHierarchies: CopySourceWbsHierarchy[], estimateDest: Estimate): WbsItem[] {
    const createWbsItems: WbsItem[] = [];

    for (const copyWbsHierarchy of copySourceWbsHierarchies) {
      const sourceWh = copyWbsHierarchy.sourceWbsHierarchy;
      const destWh = copyWbsHierarchy.destWbsHierarchy;

      if (copyWbsHierarchy.misalignedLevels || !destWh) {
        continue;
      }

      for (const estimateItemConnection of copyWbsHierarchy.estimateItemConnections) {
        let index = 0;
        let parentWbsItem: WbsItem;
        do {
          const destWbsType = destWh.wbsTypes[index];
          const sourceWbsTypeCode = sourceWh.wbsTypes[index].code;
          const wbsItemSrc = estimateItemConnection.estimateItem.wbsItemsByCode[sourceWbsTypeCode]; 

          let wbsItemDst = destWbsType.wbsItems.find((wi) => wbsItemSrc.code && wi.code ? wbsItemSrc.code == wi.code : wbsItemSrc.name == wi.name);
          if (!wbsItemDst) {
            // if we can't find the wbs item on the destination, check if we already created it for a previous item, to avoid creating duplicates
            wbsItemDst = createWbsItems.find((wi) => wi.wbsType === destWbsType && ((wbsItemSrc.code && wi.code) ? wbsItemSrc.code == wi.code : wbsItemSrc.name == wi.name));
          }

          if (!wbsItemDst) {
            wbsItemDst = wbsItemSrc.clone();
            wbsItemDst.id = Guid.create().toString();
            wbsItemDst.wbsType = destWbsType;
            wbsItemDst.estimate = estimateDest;
            wbsItemDst.estimateId = estimateDest.id;
            wbsItemDst.parentWbsItem = parentWbsItem;

            if (!createWbsItems.find((wi) => wi === wbsItemDst)) {
              createWbsItems.push(wbsItemDst);
            }
          }

          parentWbsItem = wbsItemDst;
          ++index; 
        } while (index < sourceWh.wbsTypes.length);
      }
    }

    return createWbsItems;
  }

  private connectUnassignedItemsToExistingDestEstItems(estimateDest: Estimate, copySourceWbsHierarchies: CopySourceWbsHierarchy[]) {
    for (let copySourceWbsHierarchy of copySourceWbsHierarchies) {
      if (copySourceWbsHierarchy.createdDestWbsHierarchy) {
        estimateDest.estimateItems.forEach((ei) => {
          for (let wbsType of copySourceWbsHierarchy.destWbsHierarchy.wbsTypes) {
            ei.wbsItemsByCode[wbsType.code] = wbsType.unassignedWbsItem;
          }
        });
      }
    }
  }

  // we assume at this point that any required Dest WbsHierarchies have been created.
  private  loadDestWbsItemConnections(copySourceWbsHierarchies: CopySourceWbsHierarchy[]) {
    for (const copyWbsHierarchy of copySourceWbsHierarchies) {
      const sourceWh = copyWbsHierarchy.sourceWbsHierarchy;
      const destWh = copyWbsHierarchy.destWbsHierarchy;

      if (!destWh || copyWbsHierarchy.misalignedLevels) {
        continue;
      }

      for (const estimateItemConnection of copyWbsHierarchy.estimateItemConnections) {
        let index = 0;
        do {
          const destWbsType = destWh.wbsTypes[index];
          const sourceWbsTypeCode = sourceWh.wbsTypes[index].code;
          const wbsItemSrc = estimateItemConnection.estimateItem.wbsItemsByCode[sourceWbsTypeCode]; 
          const wbsItemDst = destWbsType.wbsItems.find((wi) => wbsItemSrc.code && wi.code ? wbsItemSrc.code == wi.code : wbsItemSrc.name == wi.name);

          if (wbsItemDst) {
            estimateItemConnection.connectWbsItems.push(wbsItemDst);
          }

          ++index; 
        } while (index < sourceWh.wbsTypes.length);
      }
    }
  }

  private addItemToList(item: EstimateItem, list: EstimateItem[], estimate: Estimate, isRowCut = false) {
    if (!isRowCut) {
      item.id = estimate.getNewRecordId();
    }

    if (item.estimateId != estimate.id) {
      item.estimate = estimate;
      item.estimateId = estimate.id;
    }
    
    item.order = estimate.getNextEstimateItemOrder();
    list.push(item);
  }

  private attachCopiedWbsItems(copyTo: EstimateItem, copyFrom: EstimateItem, copyWbsHierarchies: CopySourceWbsHierarchy[]) {
    for (const cwh of copyWbsHierarchies) {
      const from = cwh.estimateItemConnections.find(eic => eic.estimateItem === copyFrom);
      if (from) {
        for (const wbsItem of from.connectWbsItems) {
          copyTo.wbsItemsByCode[wbsItem.wbsType.code] = wbsItem;
        }
      }
    }      
  }

  private addPastedItemsToEstimate(estimateDest: Estimate, estimateItems: EstimateItem[], viewState: ViewState) {
    let firstId;

    if (estimateItems.length) {
      firstId = estimateItems[0].id;
      EstimateDataSource.addEstimateItemsToEstimate(estimateDest, estimateItems);

      if (this.estimateViewRecManager.estimateDataAccess) {
        try {
          this.estimateViewRecManager.estimateDataAccess.batchAddBegin();
          this.undoRedoStack.startBlock(this.estimateViewRecManager.uiContext, ChangeType.Add, ChangeMethod.RowPaste);
          estimateItems.forEach((estimateItem) => {
            if (!estimateItem.isAssemblyFooter) {
              this.estimateViewRecManager.estimateDataAccess.addItem(estimateItem.typeId, estimateItem, ChangeMethod.RowPaste);
              const trackableChangeAdd = new TrackableChangeAddRecord(estimateItem, ChangeMethod.RowPaste);
              this.estimateViewRecManager.trackableChangeHappened(trackableChangeAdd);

              this.undoRedoStack.addChange(trackableChangeAdd, this.estimateViewRecManager.uiContext);
            }
          });
        } finally {
          this.undoRedoStack.endBlock();
          this.estimateViewRecManager.estimateDataAccess.batchAddEnd((count: number) => this.batchAddCompleted(count));
          }          
        }

      this.estimateViewRecManager.calculateTotalsPage();
      viewState.gridDataHasChanged();

      // This will cause the new view to be built according to whatever the viewInfo says
      viewState.refreshGrid(ViewTableRowsChangedReason.rows, (rows: ViewRow[]) => {
        viewState.setSelectionByRowIdAndFieldName(firstId, EstimateItem.nameof('takeoffQuantity'));
        viewState.gridSelectedItemChangedHandler();
      });
    }
  }    
}

class CopySourceWbsHierarchy { 
  public estimateItemConnections: { estimateItem: EstimateItem, connectWbsItems: WbsItem[]}[];
  public sourceWbsHierarchy: WbsHierarchy;
  public destWbsHierarchy: WbsHierarchy;
  public createdDestWbsHierarchy = false;
  public misalignedLevels = false;

  constructor(
    sourceWbsHierarchy: WbsHierarchy,
    destWbsHierarchy: WbsHierarchy,
    estimateItems: EstimateItem[]
  ) {
    this.sourceWbsHierarchy = sourceWbsHierarchy;
    this.destWbsHierarchy = destWbsHierarchy;
    this.misalignedLevels = destWbsHierarchy && sourceWbsHierarchy.wbsTypes.length !== destWbsHierarchy.wbsTypes.length;
    this.estimateItemConnections = estimateItems.map((ei) => { return { estimateItem: ei, connectWbsItems: []}});
  }
}

