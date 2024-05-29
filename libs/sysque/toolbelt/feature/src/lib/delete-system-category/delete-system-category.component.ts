/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, Output } from '@angular/core';
import { DeleteSystemCategory } from '../models/delete-system-category';
import { SystemOptionsReturnCodes } from '../sysque-system-category-options/sysque-system-category-options.component';
import { Observable } from 'rxjs';
import {
  IDeleteSystemCategoryFacade,
  DELETE_SYSTEM_CATEGORY_FACADE_TOKEN,
} from '../../../../data-access/src/lib/domain/facades-models/delete-system-category-facade-interface';
import { SysqueElectricalState } from '../models/sysque-electrical-state';
import { GlobalConstants } from '../constants/global-constants';
import { CategoryOptionsReturnCodes } from '../models/category-options-return-codes';
import { AlertType } from '../../../../../shared/ui/src/lib/enums/alert-types';

@Component({
  selector: 'sysque-delete-system-category',
  templateUrl: './delete-system-category.component.html',
  styleUrls: ['./delete-system-category.component.scss'],
})
export class DeleteSystemCategoryComponent {
  @Input() visible: boolean;
  @Input() button: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Input() showCloseButton: boolean;
  @Input() data: DeleteSystemCategory;
  @Input() componentTitle: string;
  @Output() close = new EventEmitter();
  public result: Observable<SystemOptionsReturnCodes>;
  public systemState: SysqueElectricalState;
  public windowType = '';
  public alertMessage: string;
  public alertType: string;
  public alertName: string;
  public alertHeight = 260;
  public nonAlertHeight = 210;
  public contentHeight: number;
  public showClose = false;
  public showOrNotShow = false;
  public systemName = '';

  constructor(
    @Inject(DELETE_SYSTEM_CATEGORY_FACADE_TOKEN) private deleteSystemCategoryFacade: IDeleteSystemCategoryFacade
  ) {}

  public ngOnInit(): void {
    this.windowType = this.componentTitle.includes(GlobalConstants.System)
      ? GlobalConstants.System
      : GlobalConstants.Category;
    this.systemState = this.deleteSystemCategoryFacade.getSystemState();
    this.data.msgSystemCategorymName =
      this.windowType === GlobalConstants.System
        ? this.systemState?.selectedSystem
        : this.systemState?.selectedCategory;
    this.systemName = this.systemState?.selectedSystem;
    this.contentHeight = 50;
  }

  public closeWindow(): void {
    this.deleteSystemCategoryFacade.closeWindow();
    this.visible = false;
    this.close.emit();
  }

  public showAlertMessage(alertMessage: string): void {
    this.showClose = false;
    this.alertType = AlertType.Warning;
    this.alertName = 'Failure';
    this.alertMessage = alertMessage;
    this.contentHeight = 140;
    this.height = this.alertHeight;
    this.deleteSystemCategoryFacade.windowResize(this.height);
    this.showOrNotShow = true;

    setTimeout(() => {
      this.showOrNotShow = false;
      this.height = this.nonAlertHeight;
      this.contentHeight = 70;
      this.deleteSystemCategoryFacade.windowResize(this.height);
    }, 3000);
  }

  public onDismissClick(): void {
    this.height = this.nonAlertHeight;
    this.contentHeight = 70;
  }

  public deleteSystemCategory(): void {
    if (this.windowType === GlobalConstants.System) {
      this.deleteSystem();
    } else {
      this.deleteCategory();
    }
  }

  public deleteSystem(): void {
    this.result = this.deleteSystemCategoryFacade.deleteSystem(
      GlobalConstants.DeleteSystemRequestName,
      this.data.msgSystemCategorymName
    );
    if (this.result != null) {
      this.deleteSystemCategoryFacade.updateSystemInfo(this.data.msgSystemCategorymName);
      localStorage.removeItem(GlobalConstants.SYSTEM_DELETED_SUCCESS);
      localStorage.setItem(GlobalConstants.SYSTEM_DELETED_SUCCESS, 'true');
      this.closeWindow();
    }
  }

  public deleteCategory(): void {
    const result = this.deleteSystemCategoryFacade.deleteCategory(
      GlobalConstants.DeleteCategoryRequestName,
      this.data.msgSystemCategorymName,
      this.systemName
    );
    switch (result) {
      case CategoryOptionsReturnCodes.Success:
        this.deleteSystemCategoryFacade.updateSystemInfo(this.data.msgSystemCategorymName);
        localStorage.removeItem(GlobalConstants.CATEGORY_DELETED_SUCCESS);
        localStorage.setItem(GlobalConstants.CATEGORY_DELETED_SUCCESS, 'true');
        this.closeWindow();
        break;
      case CategoryOptionsReturnCodes.CustomContent:
        this.showAlertMessage(
          GlobalConstants.CustomContentDelete +
            this.data.msgSystemCategorymName +
            '... ' +
            GlobalConstants.CustomContent
        );
        break;
      case CategoryOptionsReturnCodes.Error:
        this.showAlertMessage(GlobalConstants.ErrorCategoryOptions);
        break;
    }
  }
}
