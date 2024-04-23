/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import {
  ADD_FITTING_POPUP_FACADE_TOKEN,
  IAddFittingPopupFacade
} from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/add-fitting-popup-facade-interface';
import {
  IToolbeltFacade,
  TOOLBELT_FACADE_TOKEN
} from '../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';

@Component({
  selector: 'sysque-add-fitting-popup',
  templateUrl: './add-fitting-popup.component.html'
})
export class AddFittingPopupComponent implements OnInit, OnDestroy {
  @Input() componentTitle: string;
  @Output() close = new EventEmitter();
  isManageMode$: Observable<boolean>;
  id: string = '';
  addFittingMode = true;
  isManageMode: boolean = false;
  isApplyButtonDisabled: boolean = true;
  isManageModeSubscription: Subscription;
  constructor(
    @Inject(ADD_FITTING_POPUP_FACADE_TOKEN) public facade: IAddFittingPopupFacade,
    @Inject(TOOLBELT_FACADE_TOKEN) private toolbeltFacade: IToolbeltFacade
  ) {}

  ngOnInit(): void {
    this.toolbeltFacade.showWindow();
    this.facade.InitializeSystemInfo();

    this.isManageMode$ = this.facade.selectManageMode();

    this.isManageModeSubscription = this.isManageMode$.subscribe((data) => {
      this.isManageMode = data;
    });
  }

  onDoneClick() {
    if (this.isManageMode) {
      this.facade.setManageModeAction(false);
    } else {
      this.facade.sendClosePopupAction(false);
    }
  }

  onManageModeDoneClick() {
    this.facade.sendClosePopupActionForManageMode(false);
  }

  ngOnDestroy(): void {
    if (this.isManageModeSubscription) {
      this.isManageModeSubscription.unsubscribe();
    }
  }
}
