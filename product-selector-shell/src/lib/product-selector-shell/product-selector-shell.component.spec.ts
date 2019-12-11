/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductSelectorShellComponent } from './product-selector-shell.component';
import { FiltersComponent } from '../filters/filters.component';
import { ProductDetailsComponent } from '../product-details/product-details.component';
import { ProductListComponent } from '../product-list/product-list.component';
import { SharedButtonsModule } from '@contentselectorworkspacenew/shared/buttons';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
// import {
//   DxTextBoxModule,
//   DxSelectBoxModule,
//   DxDataGridModule,
//   DxTagBoxModule,
//   DxTabPanelModule,
//   DxAutocompleteModule,
//   DxScrollViewModule
// } from 'devextreme-angular';
import { SharedDevextremeTestDoublesModule } from '@contentselectorworkspacenew/shared/devextreme-test-doubles';
import { of } from 'rxjs';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { SharedUtilsPipesMarkTextModule } from '@contentselectorworkspacenew/shared/utils/pipes/mark-text';
import { PropertyPipe } from '../product-details/product-property.pipe';
import { provideMockStore } from '@ngrx/store/testing';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';
import { ErrorHandler } from '@angular/core';
import { SharedLoadingScreenModule } from '@contentselectorworkspacenew/shared/loading-screen';

const initialState = {
  Error: {
    error: null
  },
  Filters: {
    categories: [],
    manufacturers: [],
    diameters: [],

    selectedCategory: undefined,
    selectedManufacturers: [],
    selectedDiameter: undefined
  },
  Products: {
    products: [],
    selectedProduct: null
  },
  TrimbleId: {
    trimbleId: ''
  }
};

fdescribe('ProductSelectorShellComponent', () => {
  let component: ProductSelectorShellComponent;
  let fixture: ComponentFixture<ProductSelectorShellComponent>;
  let translateService: TranslateService;
  let spyUse: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [
        ProductSelectorShellComponent,
        FiltersComponent,
        ProductDetailsComponent,
        ProductListComponent,
        PropertyPipe
      ],
      imports: [
        TranslateModule.forRoot({}),
        // DxTextBoxModule,
        // DxTagBoxModule,
        // DxSelectBoxModule,
        // DxDataGridModule,
        // DxTabPanelModule,
        // DxScrollViewModule,
        // DxAutocompleteModule,
        SharedDevextremeTestDoublesModule,
        SharedButtonsModule,
        SharedUtilsPipesMarkTextModule,
        SharedLoadingScreenModule
      ],
      providers: [
        ErrorHandlerService,
        { provide: ErrorHandler, useClass: ErrorHandlerService },
        {
          provide: 'msdsApiUrl',
          useValue: ''
        },
        provideMockStore({ initialState })
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(ProductSelectorShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    translateService = TestBed.get(TranslateService);
    spyUse = spyOn(translateService, 'use').and.callThrough();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('check primary text button with value', () => {
    UserConfig.trimbleId = 'test';

    (component as any).setPrimaryButtonText();

    expect(component.primaryButtonTextName).toEqual('edit');
  });

  it('check primary text button without value', () => {
    UserConfig.trimbleId = null;

    (component as any).setPrimaryButtonText();

    expect(component.primaryButtonTextName).toEqual('place');
  });

  it('should use default language', () => {
    spyOn(translateService, 'getBrowserLang').and.returnValue('fr');

    fixture = TestBed.createComponent(ProductSelectorShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(spyUse).toHaveBeenCalledWith(translateService.getDefaultLang());
  });

  it('check if there is content or not', () => {
    spyOn((component as any).storeTrimbleId, 'pipe').and.returnValue(of(null));

    component.ngOnInit();

    expect(component.enablePrimaryButton).toEqual(false);
  });
});
