import { Injectable } from '@angular/core';
import { NameAndId } from '@hcworkspace/ecui/utils-common-model';
import { BehaviorSubject, Subject } from 'rxjs';

export enum TitleBarMode {
  None = '',
  Name = 'name', // this is for simple display of text not dependent on data, just the name of the page
  Estimate = 'estimate',
  CostLibrary = 'costLibrary',
  LabEqRateTable = 'labEqRateTable',
  LabEqDatabase = 'labEqLabEqDatabase',
}

// Access to the TitleBar is through this service
//
// Note: Only one page can use the TitleBar, and some pages do not use it, so if you page uses the TitelBar, make
// sure your page's ngOnDestroy() calls titleBarService.clear() so it does not leave anything behind.
//
@Injectable({
  providedIn: 'root',
})
export class TitleBarService {
  titleBarMode: TitleBarMode = TitleBarMode.None;

  private titleBarItem: BehaviorSubject<NameAndId> = new BehaviorSubject(undefined);
  private _titleBarItem$ = this.titleBarItem.asObservable();
  get titleBarItem$() {
    return this._titleBarItem$;
  }

  // For some reason, BehaviorSubject doesn't fire sometimes, so use Subject instead
  private _allTitleBarItems$ = new Subject<NameAndId[]>();
  get allTitleBarItems$() {
    return this._allTitleBarItems$;
  }

  private selectedId: BehaviorSubject<string> = new BehaviorSubject('');
  private _selectedId$ = this.selectedId.asObservable();
  get selectedId$() {
    return this._selectedId$;
  }

  private titleBarItemName: BehaviorSubject<NameAndId> = new BehaviorSubject(undefined);
  private _titleBarItemName$ = this.titleBarItemName.asObservable();
  get titleBarItemName$() {
    return this._titleBarItemName$;
  }

  setTitleBarItem(titleBarItem: NameAndId) {
    this.titleBarItem.next(titleBarItem);
  }

  setAllTitleBarItems(rateTables: NameAndId[]) {
    this.allTitleBarItems$.next(rateTables);
  }

  selectTitleBarItem(id: string) {
    this.selectedId.next(id);
  }

  updateTitleBarItemName(id: string, name: string) {
    this.titleBarItemName.next({ id, name });
  }

  setTitleBarMode(titleBarMode: TitleBarMode) {
    this.titleBarMode = titleBarMode;
  }

  public clear() {
    this.titleBarMode = TitleBarMode.None;
    this.titleBarItem.next(undefined);
  }
}
