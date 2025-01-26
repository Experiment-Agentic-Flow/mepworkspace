import { Injectable } from "@angular/core";
import { WbsTypeService } from "../services/wbstype.service";
import { WbsService } from "../services/wbs.service";
import { BehaviorSubject, Observable, Subject, forkJoin, of, throwError } from "rxjs";
import { WbsTypeDto } from "../models/dto/wbstype";
import { WbsItemDto} from "../models/dto/wbs";
import { catchError, map, tap } from "rxjs/operators";
import { WbsType, WbsItem, WbsHierarchy } from "../models/viewmodel/wbs-hierarchy-type-item";
import { FieldUtils, JsonPatch } from "@hcworkspace/ecui/utils-common";
//import { WbsItemsFacade } from "../+state/wbs-items.facade";
//import { SystemwbsesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { HttpErrorResponse } from "@angular/common/http";
import { WbsEstimateIntersectDto } from "../models/dto/wbs-estimate-intersect";
import { Guid } from "guid-typescript";

@Injectable({ providedIn: 'root' })
export class WbsLoadSaveService  {
  private allWbsHierarchiesAreLoaded = false;
  private allWbsHierarchies: WbsHierarchy[] = [];  // might not be all actually, unless allWbsHierarchiesAreLoaded is true
  private allWbsTypes: WbsType[] = []; // might not be all actually, unless allWbsHierarchiesAreLoaded is true
  private allWbsItems: WbsItem[] = []; // might not be all actually, unless allWbsHierarchiesAreLoaded is true

  public readonly wbsItemCreated$ = new BehaviorSubject<WbsItem>(null);
  public readonly wbsItemCreateFailed$ = new BehaviorSubject<{id: string, error: HttpErrorResponse}>(null);
  public readonly wbsItemUpdated$ = new BehaviorSubject<{wbsItem: WbsItem; patch: JsonPatch}>(null);
  public readonly wbsItemUpdateFailed$ = new BehaviorSubject<{id: string, error: HttpErrorResponse}>(null);
  public readonly wbsItemDeleted$ = new BehaviorSubject<{wbsItemId: string, wbsTypeId: string}>(null);
  public readonly wbsItemDeleteFailed$ = new BehaviorSubject<{id: string, error: HttpErrorResponse}>(null);

  // public readonly wbsItemIntersectCreated$ = new BehaviorSubject<WbsEstimateIntersectDto>(null);
  // public readonly wbsItemIntersectCreateFailed$ = new BehaviorSubject<HttpErrorResponse>(null);
  public readonly wbsItemIntersectsUpdated$ = new BehaviorSubject<WbsEstimateIntersectDto[]>(null);
  public readonly wbsItemIntersectsUpdateFailed$ = new BehaviorSubject<{ids: string[], error: HttpErrorResponse}>(null);
  public readonly wbsItemIntersectsDeleted$ = new BehaviorSubject<{estimateId: string, ids: string[]}>(null);
  public readonly wbsItemIntersectsDeleteFailed$ = new BehaviorSubject<{estimateId: string, ids: string[], error: HttpErrorResponse}>(null);


  //public readonly wbsTypeCreated$ = new BehaviorSubject<WbsType>(null);
  //public readonly wbsTypeCreateFailed$ = new BehaviorSubject<HttpErrorResponse>(null);
  public readonly wbsTypeUpdated$ = new BehaviorSubject<{wbsType: WbsType; patch: JsonPatch}>(null);
  public readonly wbsTypeUpdateFailed$ = new BehaviorSubject<{id: string, error: HttpErrorResponse}>(null);
  //public readonly wbsTypeDeleted$ = new BehaviorSubject<string>(null);
  //public readonly wbsTypeDeleteFailed$ = new BehaviorSubject<{id: string, error: HttpErrorResponse}>(null);

  public readonly wbsHierarchyCreated$ = new BehaviorSubject<WbsHierarchy>(null);
  public readonly wbsHierarchyCreateFailed$ = new BehaviorSubject<HttpErrorResponse>(null);
  public readonly wbsHierarchyUpdated$ = new BehaviorSubject<{wbsHierarchy: WbsHierarchy; patch: JsonPatch}>(null);
  public readonly wbsHierarchyUpdateFailed$ = new BehaviorSubject<{id: string, error: HttpErrorResponse}>(null);
  public readonly wbsHierarchyDeleted$ = new BehaviorSubject<string>(null);
  public readonly wbsHierarchyDeleteFailed$ = new BehaviorSubject<{id: string, error: HttpErrorResponse}>(null);

  public readonly wbsItemsImportFailed$ = new BehaviorSubject<{id: string, error: HttpErrorResponse}>(null);
  public readonly wbsItemsImported$ = new BehaviorSubject<boolean>(null);

  public readonly wbsHierarchiesLoadFailed$ = new BehaviorSubject<HttpErrorResponse>(null);
  public readonly isWbsHierarchiesLoaded$ = new BehaviorSubject<boolean>(null);
  unsubscribe = new Subject<void>();
  
  private checkSanity() {
    const allWbsItems1: WbsItem[] = [...this.allWbsItems];
    const allWbsTypes1: WbsType[] = [...this.allWbsTypes];
    const allWbsItems2: WbsItem[] = [];
    const allWbsTypes2: WbsType[] = [];
    try {
      this.allWbsHierarchies.forEach(wh => {
        wh.wbsTypes.forEach(wt => {
          allWbsTypes2.push(wt);
          wt.wbsItems.forEach(wi => allWbsItems2.push(wi));
        });
      });

      allWbsItems1.sort((a, b) => FieldUtils.compareStrings(a.id, b.id));
      allWbsItems2.sort((a, b) => FieldUtils.compareStrings(a.id, b.id));

      allWbsTypes1.sort((a, b) => FieldUtils.compareStrings(a.id, b.id));
      allWbsTypes2.sort((a, b) => FieldUtils.compareStrings(a.id, b.id));

      if (allWbsItems1.length != allWbsItems2.length) {
        console.log("sanity dfailure wbsItems: length")
      } else {
        allWbsItems1.forEach((wi1, index) => {
          const wi2 = allWbsItems2[index];
          if (wi1 != wi2) {
            console.log(`sanity failure wbsItems: "${wi1.code} ${wi1.name}" != "${wi2.code} ${wi2.name}"`)
          }
        });
      }

      if (allWbsTypes1.length != allWbsTypes2.length) {
        console.log("sanity dfailure wbsTypes: length")
      } else {
        allWbsTypes1.forEach((wt1, index) => {
          const wt2 = allWbsTypes2[index];
          if (wt1 != wt2) {
            console.log(`sanity failure wbsTypes: "${wt1.code} ${wt1.name}" != "${wt2.code} ${wt2.name}"`)
          }
        });
      }
    
      allWbsItems1.forEach((wi) => {
        if ( ! wi.wbsType.wbsItems.includes(wi)) {
          console.log(`sanity failure wbsItem.wbsType.wbsItems: "${wi.code} ${wi.name}" not in  "${wi.wbsType.code} ${wi.wbsType.name}"`)
        }
      });

      allWbsTypes1.forEach((wt) => {
        if ( ! wt.wbsHierarchy.wbsTypes.includes(wt)) {
          console.log(`sanity failure wbsType.wbsHierarchy.wbsTypes: "${wt.code} ${wt.name}" not in  "${wt.wbsHierarchy.code} ${wt.wbsHierarchy.name}"`)
        }
      });

    }
    catch (ex) {
      console.log("sanity failure throw")
    }
  
  }

  constructor(
    private readonly wbsTypeService: WbsTypeService,
    private readonly wbsItemService: WbsService)
    //private readonly wbsTypesFacade: SystemwbsesFacade,
    //private readonly wbsItemsFacade: WbsItemsFacade)
    {
 
    }

    importItems(wbsHierarchyId: string, formData: FormData) {
      this.wbsTypeService.importItems(wbsHierarchyId, formData).subscribe({
        next: (success) => {
          if (success === true) {
            const wbsHierarchy = this.allWbsHierarchies.firstOrDefault(wh => wh.id === wbsHierarchyId);
            if (wbsHierarchy) {
              // remove the whole hierarchy, anyone listening to wbsItemsImported$ will reload
              wbsHierarchy.wbsTypes.forEach(wt => {
                wt.wbsItems.forEach(wi => this.allWbsItems.remove(wi));
                this.allWbsTypes.remove(wt);
              });
              
              this.allWbsHierarchies.remove(wbsHierarchy);
            }

            //this.getWbsHierarchy(wbsHierarchyId);
            this.checkSanity();

            this.wbsItemsImported$.next(true);
          }
        }, 
        error: (error: HttpErrorResponse) => {
            this.wbsItemsImportFailed$.next({id: wbsHierarchyId, error: error});       
        }
      });
    }

    deleteWbsHierarchy(id: string) {
      this.wbsTypeService.delete(id).subscribe({
        next: (unused) => {
          let wbsHierarchy = this.allWbsHierarchies.firstOrDefault(wh => wh.id == id);
          if (wbsHierarchy) {
            wbsHierarchy.wbsTypes.forEach(wt => {
              wt.wbsItems.forEach(wi => this.allWbsItems.remove(wi));
              this.allWbsTypes.remove(wt);
            });
              
            this.allWbsHierarchies.remove(wbsHierarchy);
          } 

          this.checkSanity();
          this.wbsHierarchyDeleted$.next(id);
        }, 
        error: (error: HttpErrorResponse) => {
          this.checkSanity();
          this.wbsHierarchyDeleteFailed$.next({id: id, error: error});
        }
      });
    }

    updateWbsType(wbsTypeToUpdate: WbsType, patch: JsonPatch) {
      this.wbsTypeService.update<WbsTypeDto>(wbsTypeToUpdate.id, patch).subscribe({
        next: (result) => {
          if (result) {
            const wbsType = this.allWbsTypes.firstOrDefault(wt => wt.id == wbsTypeToUpdate.id);
            if (wbsType) {
              patch.items.forEach(patchItem => FieldUtils.applyJsonPatch(wbsType.wbsTypeDto, patchItem));
            }
                  
            this.checkSanity();
            this.wbsTypeUpdated$.next({ wbsType: wbsTypeToUpdate, patch: patch });
          }              
        }, 
        error: (error: HttpErrorResponse) => {
          this.checkSanity();
          this.wbsTypeUpdateFailed$.next({id: wbsTypeToUpdate.id, error: error});
        }
      });
    }

  getWbsItemChildren(wbsItem: WbsItem, allWbsItems: WbsItem[], allChildren: WbsItem[]) {
    let children = allWbsItems.filter(wi => wi.parentWbsItemId === wbsItem.id);

    if (children.length > 0) {
      allChildren = [...allChildren, ...children];
      for (const child of children) {
        this.getWbsItemChildren(child, allWbsItems, allChildren);
      }
    }
  }

  deleteWbsItem(wbsItemToDelete: WbsItem) {
    this.wbsItemService.delete(wbsItemToDelete.id).subscribe({
      next: (unused) => {
        const wbsItem = this.allWbsItems.firstOrDefault(wi => wi.id == wbsItemToDelete.id);
        if (wbsItem) {
          wbsItem.wbsType.wbsItems.remove(wbsItem);
          this.allWbsItems.remove(wbsItem);
          const children: WbsItem[] = []
          this.getWbsItemChildren(wbsItem, this.allWbsItems, children);
          children.forEach(child => {
            child.wbsType.wbsItems.remove(wbsItem);
            this.allWbsItems.remove(child);
          });
        }

        this.checkSanity();
        this.wbsItemDeleted$.next({ wbsTypeId: wbsItemToDelete.wbsType.id, wbsItemId: wbsItemToDelete.id});
      }, 
      error: (error: HttpErrorResponse) => {
        this.checkSanity();
        this.wbsItemDeleteFailed$.next({id: wbsItemToDelete.id, error: error});
      }
    });
  }

  updateWbsItem(wbsItemToUpdate: WbsItem, patch: JsonPatch) {
    this.wbsItemService.update<WbsItemDto>(wbsItemToUpdate.id, patch).subscribe({ 
      next: (result) => {
        Object.assign(wbsItemToUpdate.wbsItemDto, result);
        const wbsItemCached = this.allWbsItems.firstOrDefault(wi => wi.id == wbsItemToUpdate.id);

        if (wbsItemCached) {
          patch.items.forEach(patchItem => FieldUtils.applyJsonPatch(wbsItemCached.wbsItemDto, patchItem));
        } 

        this.checkSanity();
        this.wbsItemUpdated$.next({wbsItem: wbsItemCached, patch: patch});
      }, 
      error: (error: HttpErrorResponse) => {
        this.checkSanity();
        this.wbsItemUpdateFailed$.next({id: wbsItemToUpdate.id, error: error});
      }
    });
  }    

  updateWbsHierarchy(wbsHierarchyToUpdate: WbsHierarchy, patch: JsonPatch) {
    let wbsHierarchy = this.allWbsHierarchies.firstOrDefault(wh => wh.id == wbsHierarchyToUpdate.id);
    if (wbsHierarchy)
      patch.items.forEach(patchItem => FieldUtils.applyJsonPatch(wbsHierarchy.wbsHierarchyTypeDto, patchItem));

    // actually stored in the wbsTypeService
    this.wbsTypeService.update<WbsTypeDto>(wbsHierarchyToUpdate.id, patch).subscribe({
      next: (result) => {
        Object.assign(wbsHierarchyToUpdate.wbsHierarchyTypeDto, result);
        if (wbsHierarchy)
          Object.assign(wbsHierarchy.wbsHierarchyTypeDto, result);
        
        this.checkSanity();
        this.wbsHierarchyUpdated$.next({ wbsHierarchy: wbsHierarchyToUpdate, patch: patch });
      }, 
      error: (error: HttpErrorResponse) => {
        this.checkSanity();
        this.wbsHierarchyUpdateFailed$.next({id: wbsHierarchyToUpdate.id, error: error});
      }
    });
  }    
    getWbsHierarchies(): Observable<WbsHierarchy[]> {
      if (this.allWbsHierarchiesAreLoaded)
        return of(this.allWbsHierarchies);

      return forkJoin([
        this.wbsTypeService.getWbsTypes(),
        this.wbsItemService.getWbsItems()
      ])
      .pipe(
        catchError((error) => {
          this.wbsHierarchiesLoadFailed$.next(error);
          return of([]);
        }), 
        map(parts => {
          this.buildWbsHierarchiesFromDtos(parts[0], parts[1]);
          this.allWbsHierarchiesAreLoaded = true;
          this.isWbsHierarchiesLoaded$.next(true);
          return this.allWbsHierarchies; 
        })
      );
    }

    // If you need just the list wbsHierarchies with no child records (e.g. so you can present a list of 
    // names etc), use this.  But you might actually get fully populated wbsHierarchies if they are already cached.
    getBareWbsHierarchies(): Observable<WbsHierarchy[] | undefined> {
      if (this.allWbsHierarchiesAreLoaded) {
        return of(this.allWbsHierarchies);
      }

      return forkJoin([
        this.wbsTypeService.getWbsTypes(),
      ])
      .pipe(
        catchError((error) => {
          this.wbsHierarchiesLoadFailed$.next(error);
          return of(undefined);
        }), 
        map(parts => {
          if (parts == undefined || parts[0] == undefined)
            return undefined;
          
          const wbsTypesDtos = parts[0];
          return wbsTypesDtos.filter(wt => WbsTypeDto.isHierarchyWbsType(wt)).map(dto => new WbsHierarchy(dto)); 
        })
      );
    }
  

    getWbsHierarchy(wbsHierarchyId: string): Observable<WbsHierarchy> {
      let wbsHierarchy = this.allWbsHierarchies.firstOrDefault(wh => wh.id === wbsHierarchyId);
      if (wbsHierarchy)
        return of(wbsHierarchy);

      return forkJoin([
        // this returns wbsTypeDtos with the wbsItems already loaded
        this.wbsTypeService.getWbsTypesByRootWorkBreakDownTypeId(wbsHierarchyId),
        ])
        .pipe(map(parts => {
          const wbsHierarchy = this.buildWbsHierarchyFromWbsTypeDtosWithItems(parts[0]);
          return wbsHierarchy;
        }));
    }
  
    private buildWbsHierarchiesFromDtos(wbsTypeDtos: WbsTypeDto[], wbsItemDtos?: WbsItemDto[]): WbsHierarchy[] {
      this.allWbsHierarchies = WbsHierarchy.getHierarchiesFromWbsTypeDtos(wbsTypeDtos);
      
      let wbsItems: WbsItem[] = [];
      wbsTypeDtos.forEach(wt => {
          // turns out we have some old code that relies on checking instanceof, need to clean that up at smome point
          // if ( ! (wt instanceof WbsTypeDto))
          //   Object.setPrototypeOf(wt, WbsTypeDto.prototype);

        if (wbsItemDtos && !wt.wbses) {
          wt.wbses = wbsItemDtos.filter(wi => wi.workBreakDownTypeId == wt.id);

          // // turns out we have some old code that relies on checking instanceof, need to clean that up at smome point
          // wt.wbses.forEach(wi => {
          //   if ( ! (wi instanceof WbsItemDto))
          //     Object.setPrototypeOf(wi, WbsItemDto.prototype);
          // });
        }
        
        wt.wbses.forEach(wi => wbsItems.push(new WbsItem(wi)));
      });

      let wbsTypes: WbsType[] = [];
      this.allWbsHierarchies.forEach(wh => wh.wbsTypes.forEach(wt => wbsTypes.push(wt)));

      WbsItem.buildHierarchy(wbsTypes, wbsItems);

      this.allWbsTypes = wbsTypes;
      this.allWbsItems = wbsItems;
      this.allWbsHierarchiesAreLoaded = true;
      return this.allWbsHierarchies;
    }

    private buildWbsHierarchyFromWbsTypeDtosWithItems(wbsTypeDtos: WbsTypeDto[]): WbsHierarchy {
      let wbsHierarchies = WbsHierarchy.getHierarchiesFromWbsTypeDtos(wbsTypeDtos);
      let wbsHierarchy = wbsHierarchies.length ? wbsHierarchies[0] : new WbsHierarchy(); // should always have wbsHierarchies.length > 0!!!

      let wbsItems: WbsItem[] = [];
      wbsTypeDtos.forEach(wt => {
        if (wt.wbses) 
          wt.wbses.forEach(wi => wbsItems.push(new WbsItem(wi)));
      });

      let wbsTypes: WbsType[] = [];
      wbsHierarchy.wbsTypes.forEach(wt => wbsTypes.push(wt));

      WbsItem.buildHierarchy(wbsTypes, wbsItems);

      this.allWbsHierarchies.push(wbsHierarchy);
      wbsHierarchy.wbsTypes.forEach(wt => {
        this.allWbsTypes.push(wt);
        wt.wbsItems.forEach(wi => this.allWbsItems.push(wi));
      });

      return wbsHierarchy;
    }


    // private createWbsHierarchies2(wbsTypeDtos: WbsTypeDto[], wbsItemDtos: WbsDto[]): WbsHierarchy[] {
    //   this.allWbsHierarchies = WbsHierarchy.getHierarchiesFromWbsTypeDtos(wbsTypeDtos);
      
    //   this.allWbsTypes = [];
    //   this.allWbsHierarchies.forEach(wh => wh.wbsTypes.forEach(wt => this.allWbsTypes.push(wt)));

    //   this.allWbsItems = wbsItemDtos.map(dto => new WbsItem(dto));
    //   WbsItem.buildHierarchy(this.allWbsTypes, this.allWbsItems);

    //   return this.allWbsHierarchies;        
    // }

    private addWbsHierarchyFromWbsTypeDtos(wbsTypeDtos: WbsTypeDto[]) {
      const wbsHierarchies = WbsHierarchy.getHierarchiesFromWbsTypeDtos(wbsTypeDtos);
      if (wbsHierarchies?.length) {
        const wbsHierarchy = wbsHierarchies[0]
        this.allWbsHierarchies.push(wbsHierarchy);
        
        wbsHierarchy.wbsTypes.forEach(wt => {
          this.allWbsTypes.push(wt);
          // I think wt.wbsItems is empty, but just in case it is not
          wt.wbsItems.forEach(wi => this.allWbsItems.push(wi));
        });

        this.wbsHierarchyCreated$.next(wbsHierarchy);      
      }
    }    

    // private addWbsItemFromDto(wbsItemDto: WbsDto) {
    //   const wbsItem = new WbsItem(wbsItemDto);
    //   if (this.wbsTypes) {
    //     wbsItem.wbsType = this.wbsTypes.firstOrDefault(wt => wt.id == wbsItem.wbsItemDto.workBreakDownTypeId);
    //   }
    //   if (this.wbsItems)
    //     wbsItem.parentWbsItem = this.wbsItems.firstOrDefault(wi => wi.id == wbsItem.wbsItemDto.parentWorkBreakDownId);
      
    //   wbsItem.wbsType.wbsItems.push(wbsItem);
    //     if (this.wbsItems)
    //       this.wbsItems.push(wbsItem);

    //     this.wbsItemCreated$.next(wbsItem);
    // }    

    public createWbsHierarchy(wbsHierarchyToCreate: WbsHierarchy) {
      if ( ! wbsHierarchyToCreate.id) 
        wbsHierarchyToCreate.id = Guid.create().toString();
      
      wbsHierarchyToCreate.wbsHierarchyTypeDto.rootWorkBreakDownTypeId = wbsHierarchyToCreate.id;

      const dtos = [wbsHierarchyToCreate.wbsHierarchyTypeDto];
      wbsHierarchyToCreate.wbsTypes.forEach(wbsType => {
        if ( ! wbsType.id) 
          wbsType.id = Guid.create().toString();

        wbsType.wbsTypeDto.isOnline = wbsHierarchyToCreate.isOnline;
        wbsType.wbsTypeDto.isJobCostCategory = wbsHierarchyToCreate.isJobCostCategory;
        
        wbsType.wbsTypeDto.rootWorkBreakDownTypeId = wbsHierarchyToCreate.id;
        dtos.push(wbsType.wbsTypeDto);
      });

      return this.wbsTypeService.addHierarchy(dtos).subscribe({ 
        next: (result) => { 
          this.addWbsHierarchyFromWbsTypeDtos(result);
        }, 
        error: (error: HttpErrorResponse) => {
          // we don't report an id here because we don't have a created wbsHierarchy or wbsTypes to get the id from
          this.wbsHierarchyCreateFailed$.next(error);
        }
      });
    }

    public createWbsItem(wbsItem: WbsItem) {
      if ( ! wbsItem.id) 
        wbsItem.id = Guid.create().toString();

      this.wbsItemService.add<WbsItemDto>(wbsItem.wbsItemDto).subscribe({
        next: (result) => {
          wbsItem.wbsItemDto = result;

          this.allWbsItems.push(wbsItem);

          const wbsType = this.allWbsTypes.firstOrDefault(wt => wt.id === wbsItem.wbsType.id);
          if (wbsType) {
            // this might have been added to the wbsType already by other code, so only add if not there yet
            if ( ! wbsType.wbsItems.firstOrDefault(wi => wi.id == wbsItem.id)) { 
              wbsType.wbsItems.push(wbsItem);
            }
          }

          this.wbsItemCreated$.next(wbsItem);
          //this.addWbsItemFromDto(result);
        }, 
        error: (error) => {
          this.wbsItemCreateFailed$.next({id: wbsItem.id, error: error});
        }
      });
      //this.wbsItemsFacade.createWbsItem(wbsItemDto);
    }


    getAllWbsEstimateIntersects(estimateId: string): Observable<WbsEstimateIntersectDto[]> {
      return this.wbsItemService.getAllWbsEstimateIntersects(estimateId);
    }

    addOrUpdateWbsEstimateIntersects(intersects: WbsEstimateIntersectDto[]): Observable<WbsEstimateIntersectDto[]> {
      return this.wbsItemService.addOrUpdateWbsEstimateIntersects(intersects)
        .pipe(
          tap((values) => { this.wbsItemIntersectsUpdated$.next(values); })
        );
    }

    // addOrUpdateWbsEstimateIntersects(intersects: WbsEstimateIntersectDto[]): Observable<WbsEstimateIntersectDto[]> {
    //   return this.wbsItemService.addOrUpdateWbsEstimateIntersects(intersects);
    // }  

    deleteWbsEstimateIntersects(intersects: WbsEstimateIntersectDto[]): Observable<boolean> {
      const ids = intersects.map(i => i.id);
      return this.wbsItemService.deleteWbsEstimateIntersects(intersects)
      .pipe(
        tap((result) => { 
          this.wbsItemIntersectsDeleted$.next({ 
            estimateId: undefined, 
            ids: (result ? ids : [])
          })
        })
      );      
    }

    deleteIntersectsByEstimate(estimateId: string): Observable<boolean> {
      return this.wbsItemService.deleteIntersectsByEstimate(estimateId)
      .pipe(
        tap((result) => { 
          this.wbsItemIntersectsDeleted$.next({ 
            estimateId: estimateId, 
            ids: undefined
          })
        })
      );      
    }

    // Restore an estimate's deleted intersects upon undo
    restoreIntersectsByEstimate(estimateId: string): Observable<WbsEstimateIntersectDto[]> {
      return this.wbsItemService.restoreIntersectsByEstimate(estimateId);
    }   

    clearCreatedWbsHierarchy() {
      this.wbsHierarchyCreated$.next(null);
    }

    clearCreateWbsHierarchyFailed() {
      this.wbsHierarchyCreateFailed$.next(null);
    }

    clearUpdatedWbsHierarchy() {
      this.wbsHierarchyUpdated$.next(null);
    }

    clearUpdateWbsHierarchyFailed() {
      this.wbsHierarchyUpdateFailed$.next(null);
    }
    
    clearDeletedWbsHierarchy() {
      this.wbsHierarchyDeleted$.next(null);
    }

    clearDeleteWbsHierarchyFailed() {
      this.wbsHierarchyDeleteFailed$.next(null);
    }

    clearUpdatedWbsType() {
      this.wbsTypeUpdated$.next(null);
    }

    clearUpdateWbsTypeFailed() {
      this.wbsTypeUpdateFailed$.next(null);
    }

    clearCreatedWbsItem() {
      this.wbsItemCreated$.next(null);
    }

    clearCreateWbsItemFailed() {
      this.wbsItemCreateFailed$.next(null);
    }

    clearUpdatedWbsItem() {
      this.wbsItemUpdated$.next(null);
    }
    
    clearUpdateWbsItemFailed() {
      this.wbsItemUpdateFailed$.next(null);
    }

    clearDeletedWbsItem() {
      this.wbsItemDeleted$.next(null);
    }

    clearDeleteWbsItemFailed() {
      this.wbsItemDeleteFailed$.next(null);
    }

    clearImportedItems() {
      this.wbsItemsImported$.next(null);
    }

    clearImportItemsFailed() {
      this.wbsItemsImportFailed$.next(null);
    }

    clearLoadHierarchyFailed() {
      this.wbsHierarchiesLoadFailed$.next(null);
    }
 
    clearUpdatedWbsItemIntersects() {
      this.wbsItemIntersectsUpdated$.next(null);
    }
    
    clearUpdateWbsItemIntersectsFailed() {
      this.wbsItemIntersectsUpdateFailed$.next(null);
    }

    clearDeletedWbsItemIntersects() {
      this.wbsItemIntersectsDeleted$.next(null);
    }
    
    clearDeletedWbsItemIntersectsFailed() {
      this.wbsItemIntersectsDeleteFailed$.next(null);
    }
  }



  // massively simplify setting up unit tests by just using the provide() static method below
  export class WbsLoadSaveServiceStub {
    static provide() { return { provide: WbsLoadSaveService, useFactory: () => new WbsLoadSaveServiceStub() } }
  
    get wbsItemCreated$() {return of(undefined)};
    get wbsItemCreateFailed$() {return of(undefined)};
    get wbsItemUpdated$() {return of(undefined)};
    get wbsItemUpdateFailed$() {return of(undefined)};
    get wbsItemDeleted$() {return of(undefined)};
    get wbsItemDeleteFailed$() {return of(undefined)};
  
    //get wbsItemIntersectsCreated$() {return of(undefined)};
    //get wbsItemIntersectsCreateFailed$() {return of(undefined)};
    get wbsItemIntersectsUpdated$() {return of(undefined)};
    get wbsItemIntersectsUpdateFailed$() {return of(undefined)};
    get wbsItemIntersectsDeleted$() {return of(undefined)};
    get wbsItemIntersectsDeleteFailed$() {return of(undefined)};
  
    //get wbsTypeCreated$() {return of(undefined)};
    //get wbsTypeCreateFailed$() {return of(undefined)};
    get wbsTypeUpdated$() {return of(undefined)};
    get wbsTypeUpdateFailed$() {return of(undefined)};
    //get wbsTypeDeleteFailed$() {return of(undefined)};
    //get wbsTypeDeleted$() {return of(undefined)};
  
    get wbsHierarchyCreated$() {return of(undefined)};
    get wbsHierarchyCreateFailed$() {return of(undefined)};
    get wbsHierarchyUpdated$() {return of(undefined)};
    get wbsHierarchyUpdateFailed$() {return of(undefined)};
    get wbsHierarchyDeleted$() {return of(undefined)};
    get wbsHierarchyDeleteFailed$() {return of(undefined)};
   
    
    get wbsItemsImportFailed$() {return of(undefined)};
    get wbsItemsImported$() {return of(undefined)};
    
    get wbsHierarchiesLoadFailed$() {return of(undefined)};
    get isWbsHierarchiesLoaded$() {return of(true)};
  
    getWbsHierarchies() { return of([]); }
    getWbsTypes() { return of([]); }
    getWbsItems() { return of([]); }
    getBareWbsHierarchies() { return of([]); }
    getWbsHierarchy() { return of(WbsHierarchy.createSimpleHierarchy("1")); }
    createWbsItem() {return of({})}
    createWbsHierarchy() {}
    updateWbsItem() {}
    updateWbsType() {}
    updateWbsHierarchy() {}
    //updateWbsHierarchyLevel() {}
    resetWbsHierarchy() {}
    importItems() {}
    deleteWbsItem() {}
    deleteWbsType() {}
    deleteWbsHierarchy() {}
  
    clearCreatedWbsHierarchy() {}
    clearUpdatedWbsHierarchy() {}
    clearDeletedWbsHierarchy() {}
    
    clearCreateWbsHierarchyFailed() {}
    clearUpdateWbsHierarchyFailed() {}
    clearDeleteWbsHierarchyFailed() {}
    
    clearUpdatedWbsType() {}
    clearUpdateWbsTypeFailed() {}
    
    clearCreatedWbsItem() {}
    clearUpdatedWbsItem() {}
    clearDeletedWbsItem() {}
  
    clearCreateWbsItemFailed() {}
    clearUpdateWbsItemFailed() {}
    clearDeleteWbsItemFailed() {}
  
    clearImportedItems() {}  
    clearImportItemsFailed() {}  
    
    clearLoadHierarchyFailed() {}
  
    getAllWbsEstimateIntersects(estimateId: string) { return of([]); }
  
    addOrUpdateWbsEstimateIntersects(records: WbsEstimateIntersectDto[]) { return of([]); }
  
    //updateWbsEstimateIntersects(records: WbsEstimateIntersectDto[]) { return of([]); }
  
    deleteWbsEstimateIntersects(records: WbsEstimateIntersectDto[]) { return of([]); }
  
    deleteIntersectsByEstimate(estimateId: string) { return of(true); }
  
    restoreIntersectsByEstimate(estimateId: string) { return of([]); }
  }      