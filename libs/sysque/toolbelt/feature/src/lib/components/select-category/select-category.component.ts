/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { Observable, Subscription, of } from 'rxjs';
import { ISelectCategoryFacade, SELECT_CATEGORY_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/select-category-facade-interface';

@Component({
  selector: 'sysque-select-category',
  templateUrl: './select-category.component.html',
  standalone: false
})
export class SelectCategoryComponent implements OnInit, OnDestroy {
  @Input() selectedCategory: string ;
  @Input()categories$: Observable<any[]>;
  @Output() valueChanged: EventEmitter<any> = new EventEmitter<any>();
  disabled = false;
  key = "tabName";
  showClearButton = false;
  placeholder = "Categories";
  isManageMode$: Observable<boolean>;
  width = "305px";
  height = "30px";
  className = "select-category-box"
  isManageModeSubscription: Subscription;
 

  constructor(@Inject(SELECT_CATEGORY_FACADE_TOKEN) private selectCategoryFacade: ISelectCategoryFacade) { }

  ngOnInit(): void {
    this.categories$ = of([]);    // todo: get categories from store
    this.isManageMode$ = this.selectCategoryFacade.selectManageMode();
    this.isManageModeSubscription = this.isManageMode$.subscribe((data) => {
      this.width = data ? "472px" : "305px";
    });
  }

  onValueChanged(e: any) {
    this.valueChanged.emit(e);
  }

  ngOnDestroy(): void {
    if (this.isManageModeSubscription) {
      this.isManageModeSubscription.unsubscribe();
    }
  }
}
