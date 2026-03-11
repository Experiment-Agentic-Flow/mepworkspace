import { Injectable } from "@angular/core";
import { WbsTypeService } from "../services/wbstype.service";
import { WbsService } from "../services/wbs.service";
import { BehaviorSubject, Observable, Subject, forkJoin, from, of, throwError } from "rxjs";
import { WbsTypeDto } from "../models/dto/wbstype";
import { WbsItemDto} from "../models/dto/wbsitem";
import { catchError, map, mergeMap, tap, toArray } from "rxjs/operators";
import { WbsType, WbsItem, WbsHierarchy } from "../models/viewmodel/wbs-hierarchy-type-item";
import { FieldUtils, JsonPatch } from "@hcworkspace/ecui/utils-common";
import { HttpErrorResponse } from "@angular/common/http";
import { WbsEstimateIntersectDto } from "../models/dto/wbs-estimate-intersect";
import { Guid } from "guid-typescript";
import { WbsHierarchyDto } from "../models/dto/wbshierarchy";
import { WbsHierarchyService } from "./wbsHierarchy.service";

export interface PostChunk<T> {
  chunkIndex: number;
  chunkSize: number;
  elements: T[];
  errorMessage: string;
}

@Injectable({ providedIn: 'root' })
export class WbsLoadSaveService  {
  private allWbsHierarchiesAreLoaded = false;
  private allWbsHierarchies: WbsHierarchy[] = [];  // might not be all actually, unless allWbsHierarchiesAreLoaded is true
  private allWbsTypes: WbsType[] = []; // might not be all actually, unless allWbsHierarchiesAreLoaded is true
  private allWbsItems: WbsItem[] = []; // might not be all actually, unless allWbsHierarchiesAreLoaded is true

  public readonly wbsItemCreated$ = new BehaviorSubject<WbsItem>(null);
  public readonly wbsItemCreateFailed$ = new BehaviorSubject<{wbsItem: WbsItem, error: HttpErrorResponse}>(null);
  public readonly wbsItemUpdated$ = new BehaviorSubject<{wbsItem: WbsItem; patch: JsonPatch}>(null);
  public readonly wbsItemUpdateFailed$ = new BehaviorSubject<{id: string, error: HttpErrorResponse}>(null);
  public readonly wbsItemDeleted$ = new BehaviorSubject<{wbsItemId: string, wbsTypeId: string}>(null);
  public readonly wbsItemDeleteFailed$ = new BehaviorSubject<{id: string, error: HttpErrorResponse}>(null);

  public readonly wbsItemsCreated$ = new BehaviorSubject<WbsItem[]>(null);
  public readonly wbsItemsCreateFailed$ = new BehaviorSubject<{wbsItems: WbsItem[], error: HttpErrorResponse}>(null);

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
  public readonly wbsHierarchyCreateFailed$ = new BehaviorSubject<{wbsHierarchy: WbsHierarchy, error: HttpErrorResponse}>(null);
  public readonly wbsHierarchiesCreateFailed$ = new BehaviorSubject<{wbsHierarchies: WbsHierarchy[], error: HttpErrorResponse}>(null);
  public readonly wbsHierarchyUpdated$ = new BehaviorSubject<{wbsHierarchy: WbsHierarchy; patch: JsonPatch}>(null);
  public readonly wbsHierarchyUpdateFailed$ = new BehaviorSubject<{id: string, error: HttpErrorResponse}>(null);
  public readonly wbsHierarchyDeleted$ = new BehaviorSubject<string>(null);
  public readonly wbsHierarchyDeleteFailed$ = new BehaviorSubject<{id: string, error: HttpErrorResponse}>(null);

  public readonly wbsItemsImportFailed$ = new BehaviorSubject<{id: string, error: HttpErrorResponse}>(null);
  public readonly wbsItemsImported$ = new BehaviorSubject<boolean>(null);

  public readonly wbsItemIntersectsLoadFailed$ = new BehaviorSubject<HttpErrorResponse>(null);
  public readonly wbsHierarchiesLoadFailed$ = new BehaviorSubject<HttpErrorResponse>(null);
  public readonly isWbsHierarchiesLoaded$ = new BehaviorSubject<boolean>(null);
  unsubscribe = new Subject<void>();

  wbsHierarchyBatchChunkSize = 200;
  wbsItemBatchChunkSize = 500;  
  wbsItemBatchConcurrencyLimit = 5;
  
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
    private readonly wbsHierarchyService: WbsHierarchyService,
    private readonly wbsItemService: WbsService)
    {
    }

    importItems(wbsHierarchyId: string, formData: FormData) {
      this.wbsTypeService.importItems(wbsHierarchyId, formData).subscribe({
        next: (success) => {
          if (success === true) {
            const wbsHierarchy = this.allWbsHierarchies.find(wh => wh.id === wbsHierarchyId);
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
          let wbsHierarchy = this.allWbsHierarchies.find(wh => wh.id == id);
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
            const wbsType = this.allWbsTypes.find(wt => wt.id == wbsTypeToUpdate.id);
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
        const wbsItem = this.allWbsItems.find(wi => wi.id == wbsItemToDelete.id);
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
        const wbsItemCached = this.allWbsItems.find(wi => wi.id == wbsItemToUpdate.id);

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
    let wbsHierarchy = this.allWbsHierarchies.find(wh => wh.id == wbsHierarchyToUpdate.id);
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
          if (parts == undefined || parts.length == 0 ||  parts[0] == undefined)
            return [];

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
            return [];
          
          const wbsTypesDtos = parts[0];
          return wbsTypesDtos.filter(wt => WbsTypeDto.isHierarchyWbsType(wt)).map(dto => new WbsHierarchy(dto)); 
        })
      );
    }
  

    getWbsHierarchy(wbsHierarchyId: string): Observable<WbsHierarchy> {
      let wbsHierarchy = this.allWbsHierarchies.find(wh => wh.id === wbsHierarchyId);
      if (wbsHierarchy)
        return of(wbsHierarchy);

      return forkJoin([
        // this returns wbsTypeDtos with the wbsItems already loaded
        this.wbsTypeService.getWbsTypesByRootWorkBreakDownTypeId(wbsHierarchyId),
        ])
        .pipe(
          catchError((error) => {
            this.wbsHierarchiesLoadFailed$.next(error);
            return of([]);
          }), 
          map(parts => {
            if (parts == undefined || parts[0] == undefined)
              return undefined;
  
            const wbsHierarchy = this.buildWbsHierarchyFromWbsTypeDtosWithItems(parts[0]);
            return wbsHierarchy;
          })
        )
    }
  
    private buildWbsHierarchiesFromDtos(wbsTypeDtos: WbsTypeDto[], wbsItemDtos?: WbsItemDto[]): WbsHierarchy[] {
      this.allWbsHierarchies = WbsHierarchy.getHierarchiesFromWbsTypeDtos(wbsTypeDtos);
      
      let wbsItems: WbsItem[] = [];
      wbsTypeDtos.forEach(wt => {
        if (wbsItemDtos && !wt.wbses) {
          wt.wbses = wbsItemDtos.filter(wi => wi.workBreakDownTypeId == wt.id);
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

    public addWbsHierarchiesFromWbsTypeDtos(wbsTypeDtos: WbsTypeDto[]): WbsHierarchy[] {
      const wbsHierarchies = WbsHierarchy.getHierarchiesFromWbsTypeDtos(wbsTypeDtos);
      if (wbsHierarchies?.length) {
        for (const wbsHierarchy of wbsHierarchies) {
          this.allWbsHierarchies.push(wbsHierarchy);
          
          wbsHierarchy.wbsTypes.forEach(wt => {
            this.allWbsTypes.push(wt);
            // I think wt.wbsItems is empty, but just in case it is not
            wt.wbsItems.forEach(wi => this.allWbsItems.push(wi));
          });

          this.wbsHierarchyCreated$.next(wbsHierarchy);
        }
      }

      return wbsHierarchies;
    }  

    public addWbsHierarchiesFromWbsHierarchyDtos(wbsHierarchyDtos: WbsHierarchyDto[]): WbsHierarchy[] {
      const wbsHierarchies = wbsHierarchyDtos.map((wbsHierarchyDto) => WbsHierarchy.fromDto(wbsHierarchyDto));
      if (wbsHierarchies?.length) {
        for (const wbsHierarchy of wbsHierarchies) {
          this.allWbsHierarchies.push(wbsHierarchy);
          
          wbsHierarchy.wbsTypes.forEach(wt => {
            this.allWbsTypes.push(wt);
            // I think wt.wbsItems is empty, but just in case it is not
            wt.wbsItems.forEach(wi => this.allWbsItems.push(wi));
          });

          this.wbsHierarchyCreated$.next(wbsHierarchy);
        }
      }

      return wbsHierarchies;
    }      

    public createWbsHierarchy(wbsHierarchyToCreate: WbsHierarchy) {
      this.createWbsHierarchies([wbsHierarchyToCreate]);
    }

    public createWbsHierarchies(wbsHierarchies: WbsHierarchy[]) {
      const dtos: WbsTypeDto[] = [];

      wbsHierarchies.forEach(wbsHierarchyToCreate => {
        if ( ! wbsHierarchyToCreate.id) 
          wbsHierarchyToCreate.id = Guid.create().toString();
        
        wbsHierarchyToCreate.wbsHierarchyTypeDto.rootWorkBreakDownTypeId = wbsHierarchyToCreate.id;

        dtos.push(wbsHierarchyToCreate.wbsHierarchyTypeDto);
        wbsHierarchyToCreate.wbsTypes.forEach(wbsType => {
          if ( ! wbsType.id) 
            wbsType.id = Guid.create().toString();

          wbsType.wbsTypeDto.isOnline = wbsHierarchyToCreate.isOnline;
          wbsType.wbsTypeDto.isJobCostCategory = wbsHierarchyToCreate.isJobCostCategory;
          
          wbsType.wbsTypeDto.rootWorkBreakDownTypeId = wbsHierarchyToCreate.id;
          dtos.push(wbsType.wbsTypeDto);
        });
      });
      
      return this.wbsTypeService.addHierarchy(dtos).subscribe({ 
        next: (result) => { 
          this.addWbsHierarchyFromWbsTypeDtos(result);
        }, 
        error: (error: HttpErrorResponse) => {
          // we don't report an id here because we don't have a created wbsHierarchy or wbsTypes to get the id from
          this.wbsHierarchiesCreateFailed$.next({wbsHierarchies: wbsHierarchies, error: error});
        }
      });
    }

    public addWbsItemsFromWbsItemDtos(wbsItemDtos: WbsItemDto[]): WbsItem[] {
      const wbsItems: WbsItem[] = [];
      if (wbsItemDtos?.length) {
        for (const wbsItemDto of wbsItemDtos) {
          if (wbsItemDto) {
            const wbsItem = new WbsItem(wbsItemDto);
            const wbsType = this.allWbsTypes.find(wt => wt.id === wbsItem.wbsTypeId);
            wbsItem.wbsType = wbsType;        
            if (wbsType) {
              // this might have been added to the wbsType already by other code, so only add if not there yet
              if (!wbsType.wbsItems.find(wi => wi.id == wbsItem.id)) { 
                wbsType.wbsItems.push(wbsItem);
              }
            }

            wbsItems.push(wbsItem);

            this.allWbsItems.push(wbsItem);
          }
        }
      }

      return wbsItems;
    }  

    public createWbsItem(wbsItem: WbsItem) {
      if ( ! wbsItem.id) {
        wbsItem.id = Guid.create().toString();
      }

      if (!wbsItem.wbsType && wbsItem.wbsTypeId) {
        wbsItem.wbsType = this.allWbsTypes.find(wt => wt.id === wbsItem.wbsTypeId);        
      }

      this.wbsItemService.add<WbsItemDto>(wbsItem.wbsItemDto).subscribe({
        next: (result) => {
          wbsItem.wbsItemDto = result;

          this.allWbsItems.push(wbsItem);

          const wbsType = this.allWbsTypes.find(wt => wt.id === wbsItem.wbsType.id);
          if (wbsType) {
            // this might have been added to the wbsType already by other code, so only add if not there yet
            if (!wbsType.wbsItems.find(wi => wi.id == wbsItem.id)) { 
              wbsType.wbsItems.push(wbsItem);
            }
          }

          this.wbsItemCreated$.next(wbsItem);
        }, 
        error: (error) => {
          this.wbsItemCreateFailed$.next({wbsItem: wbsItem, error: error});
        }
      });
    }

    private getItemsFromPostChunks<T>(requestChunks: PostChunk<T>[]): T[] {
      let items: T[] = [];
      requestChunks.forEach(chunk => {
        if (!chunk.errorMessage) {
          items = items.concat(chunk.elements);
        }
      });

      return items;
    }

    private getFailedItemsFromPostChunks<T>(requestChunks: PostChunk<any>[]): T[] {
      let items: T[] = [];
      requestChunks.forEach(chunk => {
        if (chunk.errorMessage) {
          items = items.concat(chunk.elements);
        }
      });

      return items;
    }

    batchAddWbsHierarchies(wbsHierarchyDtos: WbsHierarchyDto[]):  Observable<WbsHierarchyDto[]> {
      if ( ! wbsHierarchyDtos.length) {
        return of([] as WbsHierarchyDto[]);
      }

      return this.batchAddHierarchyChunks(wbsHierarchyDtos) 
        .pipe(
          map(resultChunks => {
            const failedItemsChunks = this.getFailedItemsFromPostChunks<WbsHierarchyDto>(resultChunks);
            let resultWbsHierarchyDtos: WbsHierarchyDto[] = [];
            if (failedItemsChunks.length == 0) {
              resultWbsHierarchyDtos = this.getItemsFromPostChunks<WbsHierarchyDto>(resultChunks);

              this.addWbsHierarchiesFromWbsHierarchyDtos(resultWbsHierarchyDtos);
            } else {
              const wbsHierarchies = failedItemsChunks.map((dto) => { 
                const wbsTypeDto = new WbsTypeDto();
                wbsTypeDto.id = dto.id;
                wbsTypeDto.code = dto.code;
                wbsTypeDto.name = dto.name;
                return new WbsHierarchy(wbsTypeDto);
              });
              this.wbsHierarchiesCreateFailed$.next({ wbsHierarchies: wbsHierarchies, error: new HttpErrorResponse({})})
            }

            return resultWbsHierarchyDtos; 
          })
        );      
    }

    batchAddHierarchyChunks(dtos: WbsHierarchyDto[]): Observable<PostChunk<WbsHierarchyDto>[]> {
      if (dtos.length === 0) {
        return of([]);
      }
  
      // Create chunks of updates (each chunk will be one HTTP request)
      let chunkIndex = 0;
      const chunks: PostChunk<WbsHierarchyDto>[] = [];
      for (let index = 0; index < dtos.length; index += this.wbsHierarchyBatchChunkSize) {
        const batchEntries = dtos.slice(index, index + this.wbsHierarchyBatchChunkSize);
        
        chunks.push({
          chunkIndex: chunkIndex++,
          chunkSize: batchEntries.length,
          elements: batchEntries,
          errorMessage: null
        });
      }
      
      // Create an array of Observables, one for each HTTP batch request
      const batchRequestWbsHierarchyObservables: Observable<PostChunk<WbsHierarchyDto>>[] = chunks.map(chunk => 
        this.wbsHierarchyService.batchAddHierarchies(chunk.elements).pipe(
          map(_ => {
            // Return a new object representing the successful chunk result
            return { ...chunk, errorMessage: null }; 
          }),
          catchError(exception => {
            console.error(
              `Batch update (chunk ${chunk.chunkIndex}) failed with exception: `, 
              exception
            );
            
            // exception.error should contain the actual exception message from the backend
            const errorMessage : string = exception?.error?.toString() || exception?.message?.toString() || 'Batch update failed';
  
            // Return an Observable of a new object representing the failed chunk result
            return of({ ...chunk, errorMessage });
          })
        )
      );
      
      // Process the batchRequest observables.  We will not allow concurrent posts because the service checks existing
      // records to catch collision errors on names
      // from() converts the array of Observables into a stream that emits each Observable.
      // mergeMap() subscribes to these Observables.
      // toArray() collects all results (PostChunk) once all inner Observables complete.
      return from(batchRequestWbsHierarchyObservables).pipe(
        mergeMap(requestObservable => requestObservable),
        toArray()
      );
    }

    batchAddWbsItems(wbsItemDtos: WbsItemDto[]):  Observable<WbsItemDto[]> {
      if ( ! wbsItemDtos.length)
        return of([] as WbsItemDto[]);
      
      return this.batchAddWbsItemChunks(wbsItemDtos) 
        .pipe(
          map(resultChunks => {
            const failedItemsChunks = this.getFailedItemsFromPostChunks<WbsItemDto>(resultChunks);
            let resultWbsItemDtos: WbsItemDto[] = [];
            if (failedItemsChunks.length == 0) {
              resultWbsItemDtos = this.getItemsFromPostChunks<WbsItemDto>(resultChunks);

              this.addWbsItemsFromWbsItemDtos(resultWbsItemDtos);
          } else {
            const wbsItems = failedItemsChunks.map((dto) => new WbsItem(dto));
            this.wbsItemsCreateFailed$.next({ wbsItems: wbsItems, error: new HttpErrorResponse({})})
          }

            return resultWbsItemDtos; 
          })
        );      
    }    

    batchAddWbsItemChunks(dtos: WbsItemDto[]): Observable<PostChunk<WbsItemDto>[]> {
      if (dtos.length === 0) {
        return of([]);
      }
  
      // Create chunks of updates (each chunk will be one HTTP request)
      let chunkIndex = 0;
      const chunks: PostChunk<WbsItemDto>[] = [];
      for (let index = 0; index < dtos.length; index += this.wbsItemBatchChunkSize) {
        const batchEntries = dtos.slice(index, index + this.wbsItemBatchChunkSize);
        
        chunks.push({
          chunkIndex: chunkIndex++,
          chunkSize: batchEntries.length,
          elements: batchEntries,
          errorMessage: null
        });
      }
      
      // Create an array of Observables, one for each HTTP batch request
      const batchRequestWbsItemObservables: Observable<PostChunk<WbsItemDto>>[] = chunks.map(chunk => 
        this.wbsItemService.batchAdd(chunk.elements).pipe(
          map(_ => {
            // Return a new object representing the successful chunk result
            return { ...chunk, errorMessage: null }; 
          }),
          catchError(exception => {
            console.error(
              `Batch update (chunk ${chunk.chunkIndex}) failed with exception: `, 
              exception
            );
            
            // exception.error should contain the actual exception message from the backend
            const errorMessage : string = exception?.error?.toString() || exception?.message?.toString() || 'Batch update failed';
  
            // Return an Observable of a new object representing the failed chunk result
            return of({ ...chunk, errorMessage });
          })
        )
      );
      
      // Process the batchRequest observables.  We will not allow concurrenct posts because the service checks existing
      // records to catch collision errors on names
      // from() converts the array of Observables into a stream that emits each Observable.
      // mergeMap() subscribes to these Observables, but only up to `concurrencyLimit` at a time.
      // toArray() collects all results (PostChunk) once all inner Observables complete.
      return from(batchRequestWbsItemObservables).pipe(
        mergeMap(requestObservable => requestObservable, this.wbsItemBatchConcurrencyLimit),
        toArray()
      );
    }

    getAllWbsEstimateIntersects(estimateId: string): Observable<WbsEstimateIntersectDto[]> {
      return this.wbsItemService.getAllWbsEstimateIntersects(estimateId).pipe(
        catchError((error) => {
          this.wbsItemIntersectsLoadFailed$.next(error);
          return of([]);
        }), 
        map(wbsEstimateIntersectDtos => {
          if (wbsEstimateIntersectDtos == undefined)
            return [];
          
          return wbsEstimateIntersectDtos; 
        })
      );
    }

    addOrUpdateWbsEstimateIntersects(intersects: WbsEstimateIntersectDto[]): Observable<WbsEstimateIntersectDto[]> {
      return this.wbsItemService.addOrUpdateWbsEstimateIntersects(intersects)
        .pipe(
          tap((values) => { this.wbsItemIntersectsUpdated$.next(values); })
        );
    }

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
    
    clearCreateWbsItemsFailed() {
      this.wbsItemsCreateFailed$.next(null);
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
    createWbsItem() {}
    createWbsHierarchy() {}
    batchAddWbsItems() {return of([])}
    batchAddWbsHierarchies() {return of([])}
    updateWbsItem() {}
    updateWbsType() {}
    updateWbsHierarchy() {}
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