/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, OnDestroy, OnInit, Output } from '@angular/core';
import { RemoveSystem } from '../models/remove-system';
import { Subject, takeUntil } from 'rxjs';
import {
  IRemoveSystemCategoryFacade,
  REMOVE_SYSTEM_CATEGORY_FACADE_TOKEN,
} from '../../../../data-access/src/lib/domain/facades-models/remove-system-category-facade-interface';
import { SysqueElectricalState } from '../models/sysque-electrical-state';
import { GlobalConstants } from '../constants/global-constants';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'sysque-remove-system-category',
  templateUrl: './remove-system-category.component.html',
  styleUrls: ['./remove-system-category.component.scss'],
})
export class RemoveSystemCategoryComponent implements OnInit, OnDestroy {
  @Output() close = new EventEmitter();
  public data: RemoveSystem = {
    msgSystemName: '',
  };
  public componentTitle = '';
  private readonly closed$ = new Subject<void>();
  systemState: SysqueElectricalState;
  windowType = '';

  constructor(
    @Inject(REMOVE_SYSTEM_CATEGORY_FACADE_TOKEN) private removeSystemFacade: IRemoveSystemCategoryFacade,
    private route: ActivatedRoute
  ) {}

  public ngOnInit(): void {
    this.route.data.subscribe((data) => {
      if (data.isSystemOperation) {
        this.componentTitle = GlobalConstants.REMOVE_SYSTEM_NAME_DIALOG;
      } else if (!data.isSystemOperation) {
        this.componentTitle = GlobalConstants.REMOVE_CATEGORY_NAME_DIALOG;
      }
    });
    this.windowType = this.componentTitle.includes(GlobalConstants.System)
      ? GlobalConstants.System
      : GlobalConstants.Category;
    this.systemState = this.removeSystemFacade.getSystemState();
    this.data.msgSystemName =
      this.windowType === GlobalConstants.System
        ? this.systemState?.selectedSystem
        : this.systemState?.selectedCategory;
  }

  public ngOnDestroy(): void {
    this.closed$.next();
    this.closed$.complete();
  }

  closeWindow(): void {
    this.removeSystemFacade.closeWindow();
    this.close.emit();
  }

  removeSystem(): void {
    this.removeSystemFacade
      .removeSystem('OnRemoveSystemDialogClick', this.data.msgSystemName)
      .pipe(takeUntil(this.closed$))
      .subscribe((response) => {
        if (response != null) {
          this.removeSystemFacade.updateSystemInfo(this.data.msgSystemName);
          localStorage.removeItem(GlobalConstants.SYSTEM_DELETED_SUCCESS);
          localStorage.setItem(GlobalConstants.SYSTEM_DELETED_SUCCESS, 'true');
          this.closeWindow();
        }
      });
  }
}
