/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import { AboutInfo } from '../../../models/about-info';
import { ABOUT_DIALOG_FACADE_TOKEN, IAboutDialogFacade } from '../../../../../../data-access/src/lib/domain/facades-models/about-dialog-facade-interface';
import { IToolbeltFacade, TOOLBELT_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';

@Component({
  selector: 'hcworkspace-about-dialog',
  templateUrl: './about-dialog.component.html',
  styleUrls: ['./about-dialog.component.scss'],
})
export class AboutDialogComponent implements OnInit {
  @Input() data: AboutInfo;
  @Input() visible: boolean;
  @Input() title: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Output() close = new EventEmitter();
  showCloseButton = false;
  userEmail: string = 'dummyuser@trimble.com';
  version: string = '1.1.1';

  constructor(@Inject(ABOUT_DIALOG_FACADE_TOKEN) private aboutDialogFacade: IAboutDialogFacade,
  @Inject(TOOLBELT_FACADE_TOKEN) private toolbeltFacade: IToolbeltFacade) {
    this.getInitialData();
  }

  ngOnInit(): void {
    this.toolbeltFacade.showWindow();
  }

  closeWindow() {
    this.aboutDialogFacade.closeWindow();
    this.visible = false;
    this.close.emit();
  }

  getInitialData() {
    const response = this.aboutDialogFacade.getUserData('OnAboutDialogClick');
    if (response != null) {
      this.userEmail = response.item1;
      this.version = response.item2;
    }
  }
}
