/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { Store } from '@ngrx/store';
import {
  InitializeRootPath,
  InitializeSystemInfo,
  searchForCurateSearchAction,
  sendClosePopupAction,
  setAddFittingModeAction,
  setManageModeAction,
  showAddFittingResultPanelAction,
} from '../../+state/toolbelt.actions';
import { Observable, Subscription } from 'rxjs';
import { selectCurateSearchLastIndex, selectLastCurateSearchQuery, selectManageMode, selectHideGetMoreCurateSearchResult, selectRootPath } from '../../+state/tool-belt.selector';
import { CurateSearchVm } from '../../models/curate-search-vm';

@Component({
  selector: 'add-fitting-popup',
  templateUrl: './add-fitting-popup.component.html',
  styleUrls: ['./add-fitting-popup.component.scss'],
})
export class AddFittingPopupComponent implements OnInit, OnDestroy {
  @Input() title: string;
  @Input() data: any;
  @Input() visible: boolean;
  @Input() applicationTitle: string;
  @Input() componentTitle: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Input() showCloseButton: boolean;
  @Output() close = new EventEmitter();
  isManageMode$: Observable<boolean>;
  id: string = '';
  addFittingMode = true;
  isManageMode:boolean= false;
  isApplyButtonDisabled: boolean = true;
  isManageModeSubscription: Subscription;
  constructor(private store: Store) {}

  ngOnInit(): void {
    this.store.dispatch(InitializeSystemInfo());
    this.isManageMode$ = this.store.select(selectManageMode);
    this.isManageModeSubscription = this.store.select(selectManageMode).subscribe((data) => {
      this.isManageMode = data;
    });

  }

  onDoneClick() {
    if(this.isManageMode){
      this.store.dispatch(setManageModeAction({mode: false}))
    }else{
      this.store.dispatch(sendClosePopupAction());
    }
    
  }

  ngOnDestroy(): void {
    if (this.isManageModeSubscription) {
      this.isManageModeSubscription.unsubscribe();
    }
  }

}
