import { Guid } from 'guid-typescript';
import { EstimateItem } from '../../data/estimate-item';
// The WbsItem class that EstimateItem.wbsItemsByCode holds (distinct from the data-access
// WbsItem imported below); aliased to avoid a name clash.
import { WbsItem as EstimateWbsItem } from '../../data/WbsItem';
import {
  EstimateItemService,
  MEPEstimateDto,
  MEPEstimateCustomPayload,
  EstimateTotalsService,
  EstimateService,
} from '@hcworkspace/ecui/shared/estimates/data-access';
import {
  WbsItemDto,
  WbsItem,
  WbsHierarchy,
  WbsHierarchyDto,
  WbsTypeClients,
  WbsEstimateIntersectDto,
  WbsLoadSaveService,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { EstimateItemHelper } from '../../components/estimate/helpers/EstimateItemHelper';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { EstimateDataAccess } from '../../services/estimate-data-access';
import { EstimateChangeNotifier } from '../../services/estimate-change-notifier.service';
import { TotalsPageItem } from '../../data/totalspageitem';
import { TotalsPageItemDto } from '../../data/totalspageitemdto';
import { Estimate } from '../../data/estimate';
import { EstimateItemDto } from '@hcworkspace/ecui/shared/estimates/model';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError, concatMap, forkJoin, Observable, of, skip, Subject, takeUntil, throwError } from 'rxjs';
import { TypeId } from '../../data/TypeId';

class WtInfo {
  newId: string;
  constructor(
    public readonly id: string,
    public readonly type: WbsTypeClients
  ) {}
}

export class EstDataCloner {
  includeItems = true;
  includeTotalsPageItems = true;
  clearQuantities = false;
  includeWbses = true;

  private cloneFailed = false;
  private readonly unsubscribe = new Subject<void>();

  // Old type.code:wbs.id to new pair map
  // If needed, include parent type code in key
  private wtMap: { [key: string]: string } = {};
  private wtOldNewMap: { [key: string]: string } = {};
  private wbsOldNewMap: { [key: string]: string } = {};
  private whOldNewMap: { [key: string]: string } = {};
  // Attributes/alternate
  private attrInfos: WtInfo[];
  private alterInfo: WtInfo;
  private estimateDataAccess: EstimateDataAccess;
  private clonedEstWbsHierarchyDtos: WbsHierarchyDto[];
  private clonedEstWbsItemDtos: WbsItemDto[];
  private ecNotifier: EstimateChangeNotifier;

  constructor(
    private readonly oldEst: MEPEstimateDto,
    private readonly newMepEstimateDto: MEPEstimateDto,
    private readonly allWbsHierarchies: WbsHierarchy[],
    private readonly wbsEstimateIntersectDtos: WbsEstimateIntersectDto[],
    private readonly estimateItemDtos: EstimateItemDto[],
    private readonly totalsPageItemDtos: TotalsPageItemDto[],
    private readonly esSvc: EstimateService,
    private readonly eiSvc: EstimateItemService,
    private readonly estimateTotalsService: EstimateTotalsService,
    private readonly wbsLoadSave: WbsLoadSaveService,
    private readonly errorHandler: (error: HttpErrorResponse, typeId: TypeId) => void,
    private readonly doneHandler: (success: boolean, updateMepEst: boolean) => void
  ) {
    const estimate = new Estimate(this.newMepEstimateDto.id);
    estimate.setMepEstimateDto(this.newMepEstimateDto);
    this.ecNotifier = new EstimateChangeNotifier();
    this.estimateDataAccess = new EstimateDataAccess(
      estimate,
      this.esSvc,
      this.eiSvc,
      this.estimateTotalsService,
      this.wbsLoadSave,
      this.ecNotifier
    );
  }

  private getWtInfoById(id: string) {
    for (let wbsHierarchy of this.allWbsHierarchies) {
      const wbsType = wbsHierarchy.wbsTypes.find((wt) => wt.id == id);
      if (wbsType) return new WtInfo(wbsType.id, wbsHierarchy.wbsTypeClient);
    }

    return undefined;
  }

  private parsePayload() {
    let payload = new MEPEstimateCustomPayload();
    if (this.oldEst.customPayload) {
      payload.loadFromString(this.oldEst.customPayload);
      if (payload.wbs.attributeWbsTypeIds) {
        this.attrInfos = [];
        payload.wbs.attributeWbsTypeIds.forEach((id) => {
          const wtInfo = this.getWtInfoById(id);
          if (wtInfo) {
            wtInfo.newId = this.wtOldNewMap[id];
            this.attrInfos.push(wtInfo);
          }
        });
      }

      if (payload.wbs.alternateWbsTypeIds) {
        const id = payload.wbs.alternateWbsTypeIds[0];
        const wtInfo = this.getWtInfoById(id);
        if (wtInfo) {
          wtInfo.newId = this.wtOldNewMap[id];
          this.alterInfo = wtInfo;
        }
      }
    }
  }

  duplicate() {
    this.setupWbsDtos();
    this.parsePayload();
    const wbsEstimateIntersectDtos = this.cloneIntersects(this.wbsEstimateIntersectDtos);
    const estimateItems = this.includeItems ? this.cloneEstimateItems(this.estimateItemDtos) : [];
    const totalsPageItems = this.includeTotalsPageItems ? this.cloneTotalsPageItems(this.totalsPageItemDtos) : [];

    this.ecNotifier.itemsAddFailed$.pipe(takeUntil(this.unsubscribe)).subscribe((error) => {
      if (error) {
        const typeId = error.trackableChanges[0].typeIdOfRecord as TypeId;
        this.processError(error.error, typeId);
      }
    });

    // wbsLoadSave is a root singleton and these are BehaviorSubjects, so a subscribe
    // replays whatever failure value is currently held (e.g. from a prior failed clone).
    // skip(1) drops that replayed seed so only failures from THIS clone's saves trigger us.
    this.wbsLoadSave.wbsHierarchiesCreateFailed$.pipe(skip(1), takeUntil(this.unsubscribe)).subscribe((error) => {
      if (error) {
        this.processError(error.error, TypeId.WbsHierarchy);
      }
    });

    this.wbsLoadSave.wbsItemIntersectsUpdateFailed$.pipe(skip(1), takeUntil(this.unsubscribe)).subscribe((error) => {
      if (error) {
        this.processError(error.error, TypeId.WbsEstimateIntersect);
      }
    });

    this.saveToServices(
      this.clonedEstWbsHierarchyDtos,
      this.clonedEstWbsItemDtos,
      wbsEstimateIntersectDtos,
      totalsPageItems,
      estimateItems
    );
  }

  private cloneEstimateItems(data: EstimateItemDto[]): EstimateItem[] {
    const estimateItems: EstimateItem[] = [];
    EstimateItemHelper.parseEstimateItems(this.oldEst.id, data, estimateItems);

    if (this.clearQuantities) {
      estimateItems.forEach((ei) => {
        if (ei.takeoffQuantity) {
          const oldValue = ei.takeoffQuantity;
          ei.takeoffQuantity = 0;
          ei.recalcOnFieldChange(EstimateItem.nameof('takeoffQuantity'), oldValue, ei.takeoffQuantity);
        }
      });
    }

    // Cloned est WBS item DTOs (new ids + copied code/name) keyed by new id, so a remapped
    // assignment can be turned into a real WbsItem carrying the correct metadata.
    const clonedWbsItemDtosById = new Map<string, WbsItemDto>(this.clonedEstWbsItemDtos.map((dto) => [dto.id, dto]));

    estimateItems.forEach((ei) => {
      // ei is source estimate's, so replace
      ei.estimateId = this.newMepEstimateDto.id;
      ei.id = Guid.create().toString();

      if (!ei.wbsItemsByCode) {
        ei.wbsItemsByCode = {};
      }

      // Rebuild wbsItemsByCode from the source workBreakDownIds using real WbsItem instances
      // (the type EstimateItem.wbsItemsByCode expects, whose toDto()/toJSON() serialise correctly).
      // - Est-type WBS ids are remapped to the cloned item ids (when includeWbses is true).
      // - System WBS ids, and est-type ids when not cloning WBS, are copied verbatim.
      // toDto() later serialises wbsItemsByCode back into the workBreakDownIds DTO field.
      if (ei.workBreakDownIds) {
        Object.keys(ei.workBreakDownIds).forEach((oldCode) => {
          const oldId = ei.workBreakDownIds[oldCode];
          const key = `${oldCode}:${oldId}`;

          if (this.clonedEstWbsHierarchyDtos.length > 0 && this.wtMap.hasOwnProperty(key)) {
            // Est Wbs: remap to the cloned item when cloning WBS
            if (this.includeWbses) {
              const [newCode, newId] = this.wtMap[key].split(':');
              const clonedDto = clonedWbsItemDtosById.get(newId);
              ei.wbsItemsByCode[newCode] = new EstimateWbsItem(
                this.newMepEstimateDto.id,
                newId,
                clonedDto?.code,
                clonedDto?.name
              );
            }
          } else {
            // System Wbs, or no WBS cloning: copy the id verbatim
            ei.wbsItemsByCode[oldCode] = new EstimateWbsItem(this.newMepEstimateDto.id, oldId);
          }
        });
      }
    });

    return estimateItems;
  }

  // Emits once the async save completes successfully; completes without emitting on
  // failure (the failure is surfaced through ecNotifier.itemsAddFailed$ -> processError).
  private updateEstimateItems(estimateItems: EstimateItem[]): Observable<void> {
    if (!estimateItems.length) {
      return of(undefined);
    }
    return new Observable<void>((subscriber) => {
      this.estimateDataAccess.noUpdatesOnAdd = true;
      try {
        this.estimateDataAccess.batchAddBegin();
        estimateItems.forEach((ei) => {
          this.estimateDataAccess.addItem(ei.typeId, ei, ChangeMethod.Duplicate);
        });
      } finally {
        this.estimateDataAccess.batchAddEnd((count) => {
          if (count !== -1) {
            subscriber.next();
          }
          subscriber.complete();
        });
      }
    });
  }

  private cloneTotalsPageItems(totalsPageItemDtos: TotalsPageItemDto[]): TotalsPageItem[] {
    const totalsPageItems: TotalsPageItem[] = [];
    const idsMap = {};

    if (totalsPageItemDtos.length) {
      totalsPageItemDtos.forEach((totalsPageItemDto) => {
        const totalsPageItem = new TotalsPageItem('', '');
        const newId = Guid.create().toString();
        const oldId = totalsPageItemDto.id;

        idsMap[oldId] = newId;

        totalsPageItem.fromDto(totalsPageItemDto);

        totalsPageItem.id = newId;
        totalsPageItem.estimateId = this.newMepEstimateDto.id;

        totalsPageItems.push(totalsPageItem);
      });
    }

    // fix up ids
    totalsPageItems.forEach((tpi) => {
      const oldId = tpi.applyToMarkupsAndTotals[0];
      if (oldId) {
        const newId = idsMap[oldId];
        if (newId) {
          tpi.applyToMarkupsAndTotals[0] = newId;
        }
      }
    });

    return totalsPageItems;
  }

  // Emits once the async save completes successfully; completes without emitting on
  // failure (the failure is surfaced through ecNotifier.itemsAddFailed$ -> processError).
  private updateTotalsPageItems(totalsPageItems: TotalsPageItem[]): Observable<void> {
    if (!totalsPageItems.length) {
      return of(undefined);
    }
    return new Observable<void>((subscriber) => {
      try {
        this.estimateDataAccess.batchAddBegin();
        totalsPageItems.forEach((totalsPageItem) => {
          this.estimateDataAccess.addItem(totalsPageItem.typeId, totalsPageItem, ChangeMethod.Duplicate);
        });
      } finally {
        this.estimateDataAccess.batchAddEnd((count) => {
          if (count !== -1) {
            subscriber.next();
          }
          subscriber.complete();
        });
      }
    });
  }

  // these are already filtered down to the ones associated with the sourceEstimate
  private cloneIntersects(source: WbsEstimateIntersectDto[]): WbsEstimateIntersectDto[] {
    const clones: WbsEstimateIntersectDto[] = [];

    source.forEach((wei) => {
      const clone = new WbsEstimateIntersectDto();
      Object.assign(clone, wei);
      clone.id = Guid.create().toString();
      clone.estimateId = this.newMepEstimateDto.id;
      // System intersects may look missing because their WBS aren't mapped
      if (this.wtOldNewMap.hasOwnProperty(wei.wbsTypeId)) {
        clone.wbsTypeId = this.wtOldNewMap[wei.wbsTypeId];
        clone.wbsId = this.wbsOldNewMap[wei.wbsId];
      } else {
        // So just copy them
        clone.wbsTypeId = wei.wbsTypeId;
        clone.wbsId = wei.wbsId;
      }
      clones.push(clone);
    });

    return clones;
  }

  private doneDuplicate() {
    if (!this.cloneFailed) {
      let payloadUpdated = this.updateEstClones();
      this.teardown();
      this.doneHandler(true, payloadUpdated);
    }
  }

  // Update cloned est w/ est WBS clones
  private updateEstClones(): boolean {
    let estAttrs = this.attrInfos ? this.attrInfos.filter((wt) => wt.type === WbsTypeClients.estimate) : [];
    let hasEstAlter = this.alterInfo && this.alterInfo.type === WbsTypeClients.estimate;

    // Include est attrs/alter if true
    if (this.includeWbses) {
      estAttrs = estAttrs.filter((wt) => wt.newId !== undefined);
      if (hasEstAlter) {
        hasEstAlter = hasEstAlter && this.alterInfo.newId !== undefined;
      }
    }

    if (estAttrs.length > 0 || hasEstAlter) {
      const payload = new MEPEstimateCustomPayload();

      payload.loadFromString(this.newMepEstimateDto.customPayload);

      if (estAttrs.length > 0) {
        estAttrs.forEach((ea) => {
          payload.wbs.attributeWbsTypeIds.findAndRemove((id) => id === ea.id);
          if (this.includeWbses) {
            payload.wbs.attributeWbsTypeIds.push(ea.newId);
          }
        });
      }
      if (hasEstAlter) {
        payload.wbs.alternateWbsTypeIds = this.includeWbses ? [this.alterInfo.newId] : [];
      }

      this.newMepEstimateDto.customPayload = payload.toString();
      return true;
    }

    return false;
  }

  private setupWbsDtos() {
    this.clonedEstWbsHierarchyDtos = [];
    this.clonedEstWbsItemDtos = [];
    if (this.includeWbses) {
      for (let wbsHierarchy of this.allWbsHierarchies) {
        const wbsHierarchyDto = WbsHierarchy.toDto(wbsHierarchy);
        const isThisEstClent =
          wbsHierarchyDto.wbsTypeClient === WbsTypeClients.estimate && wbsHierarchyDto.clientId === this.oldEst.id;

        if (isThisEstClent) {
          const newWbsHierarchyId = Guid.create().toString();
          const oldWbsHierarchyId = wbsHierarchy.id;
          this.whOldNewMap[oldWbsHierarchyId] = newWbsHierarchyId;
          wbsHierarchyDto.id = newWbsHierarchyId;
          wbsHierarchyDto.clientId = this.newMepEstimateDto.id;

          for (let index = 0; index < wbsHierarchyDto.wbsTypes.length; ++index) {
            const newWbsTypeId = Guid.create().toString();
            const oldWbsTypeId = wbsHierarchy.wbsTypes[index].id;
            this.wtOldNewMap[oldWbsTypeId] = newWbsTypeId;
            wbsHierarchyDto.wbsTypes[index].id = newWbsTypeId;
          }

          this.clonedEstWbsHierarchyDtos.push(wbsHierarchyDto);

          wbsHierarchy.wbsTypes.forEach((wt) => {
            wt.wbsItems.forEach((wi) => {
              const newWbsItemId = Guid.create().toString();
              const oldWbsItemId = wi.id;
              this.wbsOldNewMap[oldWbsItemId] = newWbsItemId;
              // Map "typeCode:oldItemId" -> "typeCode:newItemId" so cloneEstimateItems
              // can remap estimate-type WBS assignments from the old item IDs to the
              // newly-cloned ones (wtMap was declared but never populated before this fix).
              this.wtMap[`${wt.code}:${oldWbsItemId}`] = `${wt.code}:${newWbsItemId}`;
              const wbsItemDto = WbsItem.toDto(wi);
              wbsItemDto.id = newWbsItemId;
              wbsItemDto.workBreakDownTypeId = this.wtOldNewMap[wi.wbsTypeId];
              wbsItemDto.parentWorkBreakDownId = this.wbsOldNewMap[wi.parentWbsItemId];
              wbsItemDto.rootWorkBreakDownTypeId = this.whOldNewMap[wi.rootWorkBreakDownTypeId];
              this.clonedEstWbsItemDtos.push(wbsItemDto);
            });
          });
        }
      }
    }
  }

  private processError(error: HttpErrorResponse, typeId: TypeId) {
    // The same backend failure can surface on more than one channel (the RxJS chain's
    // catchError and a wbsLoadSave/ecNotifier failure subject). Only report it once.
    if (this.cloneFailed) {
      return;
    }
    this.cloneFailed = true;
    this.errorHandler(error, typeId);
    this.doneHandler(false, false);
    this.teardown();
  }

  // takeUntil only tears down on a notifier *emission*; completing the Subject alone is a
  // no-op in RxJS 7, so emit first to actually unsubscribe from the (root-singleton)
  // wbsLoadSave failure channels and avoid a leaked clone reacting to later failures.
  private teardown() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  private saveToServices(
    wbsHierarchyDtos: WbsHierarchyDto[],
    wbsItemDtos: WbsItemDto[],
    wbsEstimateIntersectDtos: WbsEstimateIntersectDto[],
    totalsPageItems: TotalsPageItem[],
    estimateItems: EstimateItem[]
  ) {
    const hierObs = (
      wbsHierarchyDtos.length ? this.wbsLoadSave.batchAddWbsHierarchies(wbsHierarchyDtos) : of([] as WbsHierarchyDto[])
    ).pipe(catchError((err: HttpErrorResponse) => throwError(() => ({ error: err, typeId: TypeId.WbsHierarchy }))));

    hierObs
      .pipe(
        concatMap((resultWbsHierarchyDtos) => {
          if (resultWbsHierarchyDtos.length !== wbsHierarchyDtos.length) {
            return throwError(() => ({
              error: new HttpErrorResponse({ status: 0, statusText: 'WBS hierarchy count mismatch' }),
              typeId: TypeId.WbsHierarchy,
            }));
          }
          return (wbsItemDtos.length ? this.wbsLoadSave.batchAddWbsItems(wbsItemDtos) : of([] as WbsItemDto[])).pipe(
            catchError((err: HttpErrorResponse) => throwError(() => ({ error: err, typeId: TypeId.WbsItem })))
          );
        }),
        concatMap((resultWbsItemDtos) => {
          if (resultWbsItemDtos.length !== wbsItemDtos.length) {
            return throwError(() => ({
              error: new HttpErrorResponse({ status: 0, statusText: 'WBS item count mismatch' }),
              typeId: TypeId.WbsItem,
            }));
          }
          return (
            wbsEstimateIntersectDtos.length
              ? this.wbsLoadSave.addOrUpdateWbsEstimateIntersects(wbsEstimateIntersectDtos)
              : of([] as WbsEstimateIntersectDto[])
          ).pipe(
            catchError((err: HttpErrorResponse) =>
              throwError(() => ({ error: err, typeId: TypeId.WbsEstimateIntersect }))
            )
          );
        }),
        takeUntil(this.unsubscribe)
      )
      .subscribe({
        next: (resultWbsEstimateIntersectDtos) => {
          if (resultWbsEstimateIntersectDtos.length !== wbsEstimateIntersectDtos.length) {
            this.processError(
              new HttpErrorResponse({ status: 0, statusText: 'WBS intersect count mismatch' }),
              TypeId.WbsEstimateIntersect
            );
            return;
          }
          // Wait for the estimate item/totals saves to actually complete before reporting
          // success, so a failure during those saves is not masked by an early doneDuplicate().
          forkJoin([this.updateTotalsPageItems(totalsPageItems), this.updateEstimateItems(estimateItems)])
            .pipe(takeUntil(this.unsubscribe))
            .subscribe(() => this.doneDuplicate());
        },
        error: ({ error, typeId }: { error: HttpErrorResponse; typeId: TypeId }) => {
          this.processError(error, typeId);
        },
      });
  }
}
