/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, OnDestroy, OnInit, Output } from '@angular/core';
import { SystemOptions } from '../models/system-options';
import { SystemCategories } from '../models/system-categories';
import { AlertType } from '../../../../../shared/ui/src/lib/enums/alert-types';
import {
  SYSTEM_CATEGORY_OPTIONS_FACADE_TOKEN,
  ISystemCategoryOptionsFacade,
} from '../../../../data-access/src/lib/domain/facades-models/sysque-system-category-options-facade-interface';
import { GlobalConstants } from '../constants/global-constants';
import { Observable, Subject, takeUntil } from 'rxjs';
import { SysqueElectricalState } from '../models/sysque-electrical-state';
import { CategoryOptionsReturnCodes } from '../models/category-options-return-codes';
import { CableTrayConduitBase } from '../../../../../shared/ui/src/lib/enums/cable-tray-conduit-base';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'sysque-system-category-options',
  templateUrl: './sysque-system-category-options.component.html',
  styleUrls: ['./sysque-system-category-options.component.scss'],
})
export class SysqueSystemCategoryOptionsComponent implements OnInit, OnDestroy {
  @Output() close = new EventEmitter();
  public data: SystemOptions = {
    buttonLabel: '',
  };
  public componentTitle = '';
  public systemName = '';
  public systemOrCategoryName = '';
  public oldSystemName = '';
  public isCreateButtonDisabled = true;
  public alertMessage: string;
  public alertType: string;
  public alertName: string;
  public alertHeightSystem = 330;
  public alertHeightCategory = 283;
  public nonAlertHeightSystem = 277;
  public nonAlertHeightCategory = 223;
  public contentHeight: number;
  public showOrNotShow = false;
  public showClose = false;
  public selectedCategory: string;
  public result: Observable<SystemOptionsReturnCodes>;
  public systemState: SysqueElectricalState;
  public categoryIndex = -1;
  public disabled = false;
  public shown = false;
  public displayExpr = '';
  public categories = SystemCategories.getSystemCategories();
  public windowType = '';
  public textboxPlaceHolder = '';

    private cableTrayConduitBase = Object.values(CableTrayConduitBase).map((value) => value.toLocaleLowerCase());
    private readonly closed$ = new Subject<void>();

  constructor(
    @Inject(SYSTEM_CATEGORY_OPTIONS_FACADE_TOKEN) private systemCategoryOptionsFacade: ISystemCategoryOptionsFacade,
    private route: ActivatedRoute
  ) {}

  public ngOnInit(): void {
    this.route.data.pipe(takeUntil(this.closed$)).subscribe((data) => {
      this.data.buttonLabel = data.isCreateDialog ? GlobalConstants.CreateButton : GlobalConstants.ApplyButton;

      if (data.isCreateDialog && data.isSystemOperation) {
        this.componentTitle = GlobalConstants.CREATE_SYSTEM_NAME_DIALOG;
      } else if (!data.isCreateDialog && data.isSystemOperation) {
        this.componentTitle = GlobalConstants.RENAME_SYSTEM_NAME_DIALOG;
      } else if (data.isCreateDialog && !data.isSystemOperation) {
        this.componentTitle = GlobalConstants.CREATE_CATEGORY_NAME_DIALOG;
      } else if (!data.isCreateDialog && !data.isSystemOperation && !data.isDuplicateOperation) {
        this.componentTitle = GlobalConstants.RENAME_CATEGORY_NAME_DIALOG;
      } else {
        this.data.buttonLabel = GlobalConstants.DuplicateButton;
        this.componentTitle = GlobalConstants.DUPLICATE_SYSTEM_NAME_DIALOG;
      }
    });
    this.windowType =
      this.componentTitle && this.componentTitle.includes(GlobalConstants.System)
        ? GlobalConstants.System
        : GlobalConstants.Category;
    if (this.windowType === GlobalConstants.Category) {
      this.shown = true;
      this.textboxPlaceHolder = GlobalConstants.CategoryName;
      this.contentHeight = 83;
    } else {
      this.textboxPlaceHolder = GlobalConstants.SystemName;
      this.contentHeight = 117;
    }
    this.validateApply();
  }

  public ngOnDestroy(): void {
    this.closed$.next();
    this.closed$.complete();
  }

  public validateApply(): void {
    this.systemState = this.systemCategoryOptionsFacade.getSystemState();
    console.log(new Date(), '     ', this.systemState);
    this.systemName = this.oldSystemName = this.systemState?.selectedSystem;
    if (
      this.data.buttonLabel === GlobalConstants.ApplyButton ||
      this.data.buttonLabel === GlobalConstants.DuplicateButton
    ) {
      this.selectedCategory = this.systemState?.selectedCategory;
      this.categoryIndex = this.categories.findIndex((cat) => cat.text.trim() === this.selectedCategory.trim());
      if (this.categoryIndex > -1) {
        this.disabled = true;
      } else {
        this.disabled = false;
      }
      this.systemOrCategoryName =
        this.windowType === GlobalConstants.Category ? this.selectedCategory : this.systemName;
    }
  }

  public onUserInputChanged(): void {
    this.validateCreateButton();
  }

  public getSelectedVal(event: any): void {
    this.selectedCategory = event.value.text;
  }

  public validateCreateButton(): void {
    if (!this.systemOrCategoryName) {
      this.hideAlert();
      this.isCreateButtonDisabled = true;
      return;
    }
    this.isCreateButtonDisabled = !/^[a-zA-Z]/.test(this.systemOrCategoryName);
    if (this.isCreateButtonDisabled || this.systemOrCategoryName.trim() === '') {
      this.showAlert();
    } else {
      this.hideAlert();
    }
  }

  public onDismissClick(): void {
    this.hideAlert();
  }

  public showAlert(): void {
    let height;
    if (this.windowType === 'Category') {
      height = this.alertHeightCategory;
      this.contentHeight = 153;
    } else {
      height = this.alertHeightSystem;
      this.contentHeight = 197;
    }
    this.systemCategoryOptionsFacade.windowResize(height);
    this.showOrNotShow = true;
    this.showAlertInput();
  }

  public showAlertInput(): void {
    this.showClose = false;
    this.alertType = AlertType.Info;
    this.alertName = '';
    this.alertMessage = 'Name must start with alphabetic character';
  }

  public showAlertSelection(): void {
    this.showAlert();
    this.showClose = true;
    this.alertType = AlertType.Warning;
    this.alertName = 'Failure';
    this.alertMessage = 'Please select ' + this.windowType + ' Type';
  }

  public showAlertMessage(alertMessage: string): void {
    this.showAlert();
    this.showClose = false;
    this.alertType = AlertType.Warning;
    this.alertName = 'Failure';
    this.alertMessage = alertMessage;
    this.isCreateButtonDisabled = true;
  }

  public hideAlert(): void {
    this.setNonAlertHeight();
    this.showOrNotShow = false;
    this.showClose = false;
    this.alertType = '';
    this.alertMessage = '';
  }

  public setNonAlertHeight(): void {
    let height;
    if (this.windowType === GlobalConstants.Category) {
      height = this.nonAlertHeightCategory;
      this.contentHeight = 83;
    } else {
      height = this.nonAlertHeightSystem;
      this.contentHeight = 117;
    }
    this.systemCategoryOptionsFacade.windowResize(height);
  }

  public create(): void {
    if (
      this.windowType === GlobalConstants.System &&
      typeof this.selectedCategory == 'undefined' &&
      !this.selectedCategory
    ) {
      this.showAlertSelection();
    } else {
      this.hideAlert();
      if (this.windowType === GlobalConstants.System) {
        this.createSystem();
      } else {
        this.createCategory();
      }
    }
  }

  public createSystem(): void {
    this.requestSystemOptions()
      .pipe(takeUntil(this.closed$))
      .subscribe((result) => {
        switch (result) {
          case SystemOptionsReturnCodes.SystemExists:
            this.showAlertMessage(this.windowType + GlobalConstants.NameAlreadyExists);
            break;
          case SystemOptionsReturnCodes.Success:
            this.systemCategoryOptionsFacade.updateSystemInfo(this.systemName);
            this.notifyForUpdateSystemList();

            this.closeWindow();
            break;
          case SystemOptionsReturnCodes.Failed:
            this.showAlertMessage(GlobalConstants.SystemError);
            break;
        }
      });
  }

  public createCategory(): void {
    switch (this.requestCategoryOptions()) {
      case CategoryOptionsReturnCodes.Success: {
        this.systemCategoryOptionsFacade.updateSystemInfo(this.systemName);
        this.notifyForUpdateCategoryList();
        this.closeWindow();
        break;
      }
      case CategoryOptionsReturnCodes.CategoryExists: {
        this.showAlertMessage(this.windowType + GlobalConstants.NameAlreadyExists);
        break;
      }
      case CategoryOptionsReturnCodes.GenericTab: {
        this.showAlertMessage(GlobalConstants.GenericTab);
        break;
      }
      case CategoryOptionsReturnCodes.Error: {
        this.showAlertMessage(GlobalConstants.ErrorCategoryOptions);
        break;
      }
    }
  }

  public notifyForUpdateSystemList(): void {
    if (this.data.buttonLabel == GlobalConstants.CreateButton) {
      localStorage.removeItem(GlobalConstants.SYSTEM_CREATION_SUCCESS);
      localStorage.setItem(GlobalConstants.SYSTEM_CREATION_SUCCESS, 'true');
    } else if (this.data.buttonLabel == GlobalConstants.ApplyButton) {
      localStorage.removeItem(GlobalConstants.SYSTEM_RENAMED_SUCCESS);
      localStorage.setItem(GlobalConstants.SYSTEM_RENAMED_SUCCESS, 'true');
    } else {
      localStorage.removeItem(GlobalConstants.SYSTEM_DUPLICATED_SUCCESS);
      localStorage.setItem(GlobalConstants.SYSTEM_DUPLICATED_SUCCESS, 'true');
    }
  }

  public notifyForUpdateCategoryList(): void {
    if (this.data.buttonLabel == GlobalConstants.CreateButton) {
      localStorage.removeItem(GlobalConstants.CATEGORY_CREATION_SUCCESS);
      localStorage.setItem(GlobalConstants.CATEGORY_CREATION_SUCCESS, 'true');
    } else {
      localStorage.removeItem(GlobalConstants.CATEGORY_RENAMED_SUCCESS);
      localStorage.setItem(GlobalConstants.CATEGORY_RENAMED_SUCCESS, 'true');
    }
  }

  public requestSystemOptions(): Observable<SystemOptionsReturnCodes> {
    switch (this.data.buttonLabel) {
      case GlobalConstants.CreateButton:
        return this.systemCategoryOptionsFacade.requestSystemOptions(
          GlobalConstants.CreateSystemRequestName,
          this.systemOrCategoryName,
          this.selectedCategory
        );
      case GlobalConstants.ApplyButton:
        return this.systemCategoryOptionsFacade.requestSystemOptions(
          GlobalConstants.RenameSystemRequestName,
          this.systemOrCategoryName,
          this.selectedCategory,
          this.oldSystemName
        );
      case GlobalConstants.DuplicateButton:
        return this.systemCategoryOptionsFacade.requestSystemOptions(
          GlobalConstants.DuplicateSystemRequestName,
          this.systemOrCategoryName,
          this.oldSystemName
        );
    }
  }

  public requestCategoryOptions(): CategoryOptionsReturnCodes {
    let result: CategoryOptionsReturnCodes;
    if (this.cableTrayConduitBase.includes(this.systemOrCategoryName.toLowerCase())) {
      return CategoryOptionsReturnCodes.GenericTab;
    }

    const requestName =
      this.data.buttonLabel == GlobalConstants.CreateButton
        ? GlobalConstants.CreateCategoryRequestName
        : GlobalConstants.RenameCategoryRequestName;

    this.systemCategoryOptionsFacade
      .requestCategoryOptions(requestName, this.systemOrCategoryName, this.systemName, this.selectedCategory)
      .pipe(takeUntil(this.closed$))
      .subscribe((response) => {
        result = response;
      });
    return result;
  }

  public closeWindow(): void {
    this.systemCategoryOptionsFacade.closeWindow();
    this.close.emit();
  }
}

export enum SystemOptionsReturnCodes {
  SystemExists = 0,
  Success = 1,
  Failed = 2,
}
