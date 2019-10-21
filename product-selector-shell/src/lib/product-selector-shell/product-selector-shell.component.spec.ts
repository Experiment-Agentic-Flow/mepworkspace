/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductSelectorShellComponent } from './product-selector-shell.component';
import { FiltersComponent } from '../filters/filters.component';
import { ProductDetailsComponent } from '../product-details/product-details.component';
import { ProductListComponent } from '../product-list/product-list.component';
import { SharedButtonsModule } from '@contentselectorworkspacenew/shared/buttons';
import { TranslateModule } from '@ngx-translate/core';
import {
  DxTextBoxModule,
  DxSelectBoxModule,
  DxDataGridModule,
  DxTagBoxModule,
  DxTabPanelModule
} from 'devextreme-angular';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';

describe('ProductSelectorShellComponent', () => {
  let component: ProductSelectorShellComponent;
  let fixture: ComponentFixture<ProductSelectorShellComponent>;
  const storeMock = {
    pipe() {
      return of({
        selectablePropertiesHeader: [],
        selectablePropertiesContent: [],
        components: []
      });
    },
    dispatch() {}
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [
        ProductSelectorShellComponent,
        FiltersComponent,
        ProductDetailsComponent,
        ProductListComponent
      ],
      imports: [
        SharedButtonsModule,
        TranslateModule.forRoot({}),
        DxTextBoxModule,
        DxTagBoxModule,
        DxSelectBoxModule,
        DxDataGridModule,
        DxTabPanelModule
      ],
      providers: [
        { provide: Store, useValue: storeMock },
        {
          provide: 'msdsApiUrl',
          useValue:
            'https://stg-mepschemadataservice.mepdevelopment.com/api/v1/'
        }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(ProductSelectorShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
