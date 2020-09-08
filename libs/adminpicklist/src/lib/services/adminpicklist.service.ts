import { BehaviorSubject } from "rxjs";
import { SystemViewModel, PickList } from "@hcworkspace/hcui/picklist/data-access";
import { Injectable } from "@angular/core";

@Injectable({
  providedIn: 'root'
})
export class AdminPicklistService {
  // devnote: need behavior subject so we can intialize it which allows
  // first time call from app to get that first value
  private _systemsToUpdate: BehaviorSubject<SystemViewModel[]> = new BehaviorSubject(null);
  systemsToUpdate$ = this._systemsToUpdate.asObservable();

  private _allPicklistsToUpdate: BehaviorSubject<PickList[]> = new BehaviorSubject(null);
  allPicklistsToUpdate$ = this._allPicklistsToUpdate.asObservable();

  private _picklistToUpdate: BehaviorSubject<PickList> = new BehaviorSubject(null);
  picklistToUpdate$ = this._picklistToUpdate.asObservable();

  private _picklistToDelete: BehaviorSubject<PickList> = new BehaviorSubject(null);
  picklistToDelete$ = this._picklistToDelete.asObservable();

  private _picklistNameUnique: BehaviorSubject<boolean> = new BehaviorSubject(false);
  picklistNameUnique$ = this._picklistNameUnique.asObservable();

  private _partUnique: BehaviorSubject<boolean> = new BehaviorSubject(null);
  partUnique$ = this._partUnique.asObservable();

  private _partsReordered: BehaviorSubject<boolean> = new BehaviorSubject(false);
  partsReordered$ = this._partsReordered.asObservable();

  private _partCurdInProgress: BehaviorSubject<boolean> = new BehaviorSubject(false);
  partCurdInProgress$ = this._partCurdInProgress.asObservable();

  private _picklistsReordered: BehaviorSubject<boolean> = new BehaviorSubject(false);
  picklistsReordered$ = this._picklistsReordered.asObservable();

  private _systemsReordered: BehaviorSubject<boolean> = new BehaviorSubject(false);
  systemsReordered$ = this._systemsReordered.asObservable();

  private _picklistDeleted: BehaviorSubject<boolean> = new BehaviorSubject(false);
  picklistDeleted$ = this._picklistDeleted.asObservable();

  private _picklistsPublished: BehaviorSubject<boolean> = new BehaviorSubject(false);
  picklistsPublished$ = this._picklistsPublished.asObservable();

  private _picklistsRevertChanges: BehaviorSubject<boolean> = new BehaviorSubject(false);
  picklistsRevertChanges$ = this._picklistsRevertChanges.asObservable();

  updateSystems(systems: SystemViewModel[]) {
    this._systemsToUpdate.next(systems);
  }

  updateAllPicklists(picklists: PickList[]) {
    this._allPicklistsToUpdate.next(picklists);
  }

  updatePicklist(picklist: PickList) {
    this._picklistToUpdate.next(picklist);
  }

  deletePicklist(picklist: PickList) {
    this._picklistToDelete.next(picklist);
  }

  setPicklistNameIsUnique(isUnique: boolean) {
    this._picklistNameUnique.next(isUnique);
  }

  setPartsIsReordered(isReordered: boolean) {
    this._partsReordered.next(isReordered);
  }

  setPartCurdProgress(isLoading: boolean) {
    this._partCurdInProgress.next(isLoading);
  }

  setPicklistsIsReordered(isReordered: boolean) {
    this._picklistsReordered.next(isReordered);
  }

  setSystemsIsReordered(isReordered: boolean) {
    this._systemsReordered.next(isReordered);
  }

  setPicklistsIsPublished(isPublished: boolean) {
    this._picklistsPublished.next(isPublished);
  }

  setPicklistIsDeleted(isDeleted: boolean) {
    this._picklistDeleted.next(isDeleted);
  }

  setPicklistsIsRevertChanges(isRevertChagnes: boolean) {
    this._picklistsRevertChanges.next(isRevertChagnes);
  }

  setPartIsUnique(isUnique: boolean) {
    this._partUnique.next(isUnique);
  }
}
