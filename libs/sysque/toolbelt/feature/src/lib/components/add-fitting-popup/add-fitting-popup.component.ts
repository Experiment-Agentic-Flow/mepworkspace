/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Store } from '@ngrx/store';
import {
  InitializeSystemDef,
  sendClosePopupAction,
  setAddFittingModeAction,
  setManageModeAction,
  showAddFittingResultPanelAction,
} from '../../+state/toolbelt.actions';
import { Observable } from 'rxjs';
import { selectManageMode } from '../../+state/tool-belt.selector';

@Component({
  selector: 'add-fitting-popup',
  templateUrl: './add-fitting-popup.component.html',
  styleUrls: ['./add-fitting-popup.component.scss'],
})
export class AddFittingPopupComponent implements OnInit {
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
  isManageMode = false;
  isApplyButtonDisabled: boolean = true;

  constructor(private store: Store) {}
  ngOnInit(): void {
    this.store.dispatch(InitializeSystemDef());
    this.isManageMode$ = this.store.select(selectManageMode);
    this.isManageMode$.subscribe((data) => {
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
}
