/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductSelectorShellComponent } from './product-selector-shell.component';
import { FiltersComponent } from '../filters/filters.component';
import { ProductDetailsComponent } from '../product-details/product-details.component';
import { ProductListComponent } from '../product-list/product-list.component';
import { SharedButtonsModule } from '@contentselectorworkspacenew/shared/buttons';
import { SharedDevextremeTestDoublesModule } from '@contentselectorworkspacenew/shared/devextreme-test-doubles';
import { of } from 'rxjs';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { SharedUtilsPipesMarkTextModule } from '@contentselectorworkspacenew/shared/utils/pipes/mark-text';
import { PropertyPipe } from '../product-details/product-property.pipe';
import { provideMockStore } from '@ngrx/store/testing';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';
import { ErrorHandler } from '@angular/core';
import { SharedLoadingScreenModule } from '@contentselectorworkspacenew/shared/loading-screen';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';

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

describe('ProductSelectorShellComponent', () => {
  let component: ProductSelectorShellComponent;
  let fixture: ComponentFixture<ProductSelectorShellComponent>;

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
        TranslocoTestingModule,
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
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('check primary text button with value', () => {
    UserConfig.trimbleIdEditMode = 'test';

    (component as any).setPrimaryButtonText();

    expect(component.primaryButtonTextName).toEqual('edit');
  });

  it('check primary text button without value', () => {
    UserConfig.trimbleIdEditMode = null;

    (component as any).setPrimaryButtonText();

    expect(component.primaryButtonTextName).toEqual('place');
  });

  it('check if there is content or not', () => {
    spyOn((component as any).storeTrimbleId, 'pipe').and.returnValue(of(null));

    component.ngOnInit();

    expect(component.enablePrimaryButton).toEqual(false);
  });

  using
    .cases(['', 0], [undefined, 0], [null, 0], ['12345', 1])
    .it(
      'Check edit mode',
      (trimbleIdEditMode: string, getProductByIdCalls: number) => {
        spyOn(
          (component as any).dataAccessService,
          'getProductById'
        ).and.returnValue(of({}));

        spyOn(UserConfig, 'setBoundObject').and.callFake(url => {
          UserConfig.trimbleIdEditMode = trimbleIdEditMode;
          return UserConfig.stringEmpty;
        });

        component.ngOnInit();

        expect(
          (component as any).dataAccessService.getProductById
        ).toHaveBeenCalledTimes(getProductByIdCalls);
      }
    );
});
