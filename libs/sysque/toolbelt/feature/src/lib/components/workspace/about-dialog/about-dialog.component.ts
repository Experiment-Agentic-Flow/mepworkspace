/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, OnDestroy, OnInit, Output } from '@angular/core';
import { AboutInfo } from '../../../models/about-info';
import {
  ABOUT_DIALOG_FACADE_TOKEN,
  IAboutDialogFacade,
} from '../../../../../../data-access/src/lib/domain/facades-models/about-dialog-facade-interface';
import { take } from 'rxjs';
import { AcrylicSurfaceService } from '../../../acrylic-surface/acrylic-surface.service';

@Component({
  selector: 'sysque-about-dialog',
  templateUrl: './about-dialog.component.html',
  styleUrls: ['./about-dialog.component.scss'],
})
export class AboutDialogComponent implements OnInit, OnDestroy {
  public componentTitle = '';
  public data: AboutInfo = {
    companyName: '',
    copyrights: '',
    productName: '',
  };

  @Output() close = new EventEmitter();
  showCloseButton = false;
  userEmail: string = 'dummyuser@trimble.com';
  version: string = '1.1.1';

  ngOnInit(): void {
    this.data.companyName = 'Trimble Inc.';
    this.data.copyrights = '© Copyright 2024, Trimble Inc.';
    this.data.productName = 'SysQue Electrical';
    this.getInitialData();
  }

  public ngOnDestroy(): void {
    this.acrylicSurfaceService.hide();
  }

  constructor(@Inject(ABOUT_DIALOG_FACADE_TOKEN) private aboutDialogFacade: IAboutDialogFacade, private acrylicSurfaceService: AcrylicSurfaceService) {}

  closeWindow() {
    this.aboutDialogFacade.closeWindow();
    this.close.emit();
    this.acrylicSurfaceService.hide();
  }

  getInitialData() {
    this.aboutDialogFacade
      .getUserData('OnAboutDialogClick')
      .pipe(take(1))
      .subscribe((response) => {
        if (response !== null) {
          this.userEmail = response.item1;
          this.version = response.item2;
        }
      });
  }
}
