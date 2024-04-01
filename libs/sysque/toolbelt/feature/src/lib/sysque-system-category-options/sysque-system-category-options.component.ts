/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import { SystemOptions } from '../models/system-options';
import { SystemCategories } from '../models/system-categories';
import { AlertType } from '../../../../../shared/ui/src/lib/enums/alert-types';
import {
  SYSTEM_CATEGORY_OPTIONS_FACADE_TOKEN,
  ISystemCategoryOptionsFacade,
} from '../../../../data-access/src/lib/domain/facades-models/sysque-system-category-options-facade-interface';
import { GlobalConstants } from '../constants/global-constants';
import { Observable } from 'rxjs';
import { SysqueElectricalState } from '../models/sysque-electrical-state';

@Component({
  selector: 'sysque-system-category-options',
  templateUrl: './sysque-system-category-options.component.html',
  styleUrls: ['./sysque-system-category-options.component.scss'],
})
export class SysqueSystemCategoryOptionsComponent implements OnInit {
  @Input() visible: boolean;
  @Input() button: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  showCloseButton = false;
  @Input() data: SystemOptions;
  @Input() componentTitle: string;
  @Output() close = new EventEmitter();
  systemName = '';
  oldSystemName = '';
  isCreateButtonDisabled = true;
  alertMessage: string;
  alertType: string;
  alertName: string;
  alertHeightSystem = 330;
  alertHeightCategory = 283;
  nonAlertHeightSystem = 277;
  nonAlertHeightCategory = 223;
  contentHeight: number;
  showOrNotShow = false;
  showClose = false;
  selectedCategory: string;
  result: Observable<SystemOptionsReturnCodes>;
  systemState: SysqueElectricalState;
  categoryIndex = -1;
  disabled = false;
  shown = false;
  displayExpr = '';
  categories = SystemCategories.getSystemCategories();
  message = '';
  textboxPlaceHolder = '';

  constructor(
    @Inject(SYSTEM_CATEGORY_OPTIONS_FACADE_TOKEN) private systemCategoryOptionsFacade: ISystemCategoryOptionsFacade
  ) {}

  ngOnInit(): void {
    this.message = this.componentTitle && this.componentTitle.includes(GlobalConstants.System) ? GlobalConstants.System : GlobalConstants.Category;
    if (this.message === GlobalConstants.Category) {
      this.shown = true;
      this.textboxPlaceHolder = GlobalConstants.CategoryName;
      this.contentHeight = 83;
    } else {
      this.textboxPlaceHolder = GlobalConstants.SystemName;
      this.contentHeight = 117;
    }
    this.systemCategoryOptionsFacade.showWindow();
    this.systemState = this.systemCategoryOptionsFacade.getSystemState();

    this.validateApply();
  }

  validateApply() {
    if (this.data.buttonLabel === 'Apply') {
      this.systemState = this.systemCategoryOptionsFacade.getSystemState();
      this.systemName = this.oldSystemName = this.systemState?.selectedSystem;
      this.selectedCategory = this.systemState?.selectedCategory;
      this.categoryIndex = this.categories.findIndex((cat) => cat.text.trim() === this.selectedCategory.trim());
      if (this.categoryIndex > -1) {
        this.disabled = true;
      } else {
        this.disabled = false;
      }
    }
  }

  onUserInputChanged() {
    this.validateCreateButton();
  }

  getSelectedVal(event: any) {
    this.selectedCategory = event.value.text;
  }

  validateCreateButton() {
    if (!this.systemName) {
      this.hideAlert();
    }
    this.isCreateButtonDisabled = !/^[a-zA-Z]/.test(this.systemName);
    if (this.isCreateButtonDisabled || this.systemName.trim() === '') {
      this.showAlert();
    } else {
      this.hideAlert();
    }
  }

  onDismissClick(event: any) {
    if (event) {
      if (this.message === 'Category') {
        this.height = this.nonAlertHeightCategory;
      } else {
        this.height = this.nonAlertHeightSystem;
      }
    }
  }

  showAlert() {
    if (this.message === 'Category') {
      this.height = this.alertHeightCategory;
      this.contentHeight = 153;
    } else {
      this.height = this.alertHeightSystem;
      this.contentHeight = 197;
    }
    this.systemCategoryOptionsFacade.windowResize(this.height);
    this.showOrNotShow = true;
    this.showAlertInput();
  }

  showAlertInput() {
    this.showClose = false;
    this.alertType = AlertType.Info;
    this.alertName = '';
    this.alertMessage = 'Name must start with alphabetic character';
  }

  showAlertSelection() {
    this.showAlert();
    this.showClose = true;
    this.alertType = AlertType.Warning;
    this.alertName = 'Failure';
    this.alertMessage = 'Please select ' + this.message + ' Type';
  }

  showAlertOnSystemExists() {
    this.showAlert();
    this.showClose = false;
    this.alertType = AlertType.Warning;
    this.alertName = 'Failure';
    this.alertMessage = this.message + ' name already exists';
  }

  hideAlert() {
    if (this.message === 'Category') {
      this.height = this.alertHeightCategory;
      this.contentHeight = 83;
    } else {
      this.height = this.alertHeightSystem;
      this.contentHeight = 117;
    }
    this.setNonAlertHeight();
    this.showOrNotShow = false;
    this.showClose = false;
    this.alertType = '';
    this.alertMessage = '';
  }

  setNonAlertHeight() {
    if (this.message === GlobalConstants.Category) {
      this.height = this.nonAlertHeightCategory;
    } else {
      this.height = this.nonAlertHeightSystem;
    }
    this.systemCategoryOptionsFacade.windowResize(this.height);
  }

  createSystem() {
    if (typeof this.selectedCategory == 'undefined' && !this.selectedCategory) {
      this.showAlertSelection();
    } else {
      this.hideAlert();
      this.requestSystemOptions().subscribe((result) => {
        if (result === SystemOptionsReturnCodes.SystemExists) {
          this.showAlertOnSystemExists();
        } else {
          this.systemCategoryOptionsFacade.updateSystemInfo(this.systemName);
          this.notifyForUpdateSystemList();

          this.closeWindow();
        }
      });
    }
  }

  notifyForUpdateSystemList() {
    if (this.data.buttonLabel == 'Create') {
      localStorage.removeItem(GlobalConstants.SYSTEM_CREATION_SUCCESS);
      localStorage.setItem(GlobalConstants.SYSTEM_CREATION_SUCCESS, 'true');
    } else {
      localStorage.removeItem(GlobalConstants.SYSTEM_RENAMED_SUCCESS);
      localStorage.setItem(GlobalConstants.SYSTEM_RENAMED_SUCCESS, 'true');
    }
  }

  updateSystemList() {
    if (this.data.buttonLabel == 'Create') {
      localStorage.removeItem(GlobalConstants.SYSTEM_CREATION_SUCCESS);
      localStorage.setItem(GlobalConstants.SYSTEM_CREATION_SUCCESS, 'true');
    } else {
      localStorage.removeItem(GlobalConstants.SYSTEM_RENAMED_SUCCESS);
      localStorage.setItem(GlobalConstants.SYSTEM_RENAMED_SUCCESS, 'true');
    }
  }

  requestSystemOptions() {
    return this.data.buttonLabel == 'Create'
      ? this.systemCategoryOptionsFacade.requestSystemOptions(
          'OnCreateSystemDialogClick',
          this.systemName,
          this.selectedCategory
        )
      : this.systemCategoryOptionsFacade.requestSystemOptions(
          'OnRenameSystemDialogClick',
          this.systemName,
          this.selectedCategory,
          this.oldSystemName
        );
  }

  closeWindow() {
    this.systemCategoryOptionsFacade.closeWindow();
    this.visible = false;
    this.close.emit();
  }
}

export enum SystemOptionsReturnCodes {
  SystemExists = 0,
  Success = 1,
  Failed = 2,
}
