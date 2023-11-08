/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Store } from '@ngrx/store';
import {
  InitializeSystemInfo,
  sendClosePopupAction,
  setAddFittingModeAction,
  showAddFittingResultPanelAction,
} from '../../+state/toolbelt.actions';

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
  id: string = '';
  addFittingMode = true;
  isApplyButtonDisabled: boolean = true;

  constructor(private store: Store) {}
  ngOnInit(): void {
    this.store.dispatch(InitializeSystemInfo());
  }

  onDoneClick() {
    this.store.dispatch(sendClosePopupAction());
  }
}
