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
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { SharedUtilsPipesMarkTextModule } from '@contentselectorworkspacenew/shared/utils/pipes/mark-text';
import { PropertyPipe } from '../product-details/product-property.pipe';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';
import { ErrorHandler } from '@angular/core';
import { SharedLoadingScreenModule } from '@contentselectorworkspacenew/shared/loading-screen';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';

import { Store } from '@ngrx/store';
import {
  TrimbleIdState,
  FiltersState,
  ProductsState,
  ErrorState
} from '../+state/ps-shell.reducer';
import { stringEmpty } from 'libs/ps/util/src/lib/util-data';

const mockedState = {
  Error: {
    error: null
  },
  Filters: {
    categories: [],
    manufacturers: [],
    diameters: [],
    suggestions: [],

    selectedCategory: undefined,
    selectedManufacturers: [],
    selectedDiameter: undefined,
    searchedWord: undefined,

    showCategoriesLoadingScreen: false,
    showManufacturersLoadingScreen: false,
    showDiametersLoadingScreen: false,
    error: undefined
  },
  Products: {
    lastLoadedProducts: [],
    showProductListLoadingScreen: false,
    selectedProduct: null,
    error: undefined,
    editTrimbleId: stringEmpty
  },
  TrimbleId: {
    trimbleId: stringEmpty
  }
};

describe('ProductSelectorShellComponent', () => {
  let store: MockStore<{
    Error: ErrorState;
    Products: ProductsState;
    Filters: FiltersState;
    TrimbleId: TrimbleIdState;
  }>;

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
          useValue: stringEmpty
        },
        provideMockStore({ initialState: mockedState })
      ]
    }).compileComponents();
    store = TestBed.get<
      Store<{
        Error: ErrorState;
        Products: ProductsState;
        Filters: FiltersState;
        TrimbleId: TrimbleIdState;
      }>
    >(Store);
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

  it('onInit', () => {
    spyOn(UserConfig, 'setBoundObject').and.callFake(() => stringEmpty);
    spyOn(component as any, 'setPrimaryButtonText').and.callFake(() => {});
    spyOn(component as any, 'setTrimbleId').and.callFake(() => {});
    spyOn(component as any, 'setError').and.callFake(() => {});

    component.ngOnInit();

    expect(UserConfig.setBoundObject).toHaveBeenCalledTimes(1);
    expect((component as any).setPrimaryButtonText).toHaveBeenCalledTimes(1);
    expect((component as any).setTrimbleId).toHaveBeenCalledTimes(1);
    expect((component as any).setError).toHaveBeenCalledTimes(1);
  });

  using
    .cases([stringEmpty, 0], [undefined, 0], [null, 0], ['12345', 1])
    .it(
      'Check edit mode',
      (trimbleIdEditMode: string, getProductByIdCalls: number) => {
        spyOn(UserConfig, 'setBoundObject').and.callFake(url => {
          UserConfig.trimbleIdEditMode = trimbleIdEditMode;
          return UserConfig.stringEmpty;
        });
        spyOn((component as any).storeProducts, 'dispatch').and.callFake(
          () => {}
        );

        component.ngOnInit();

        expect((component as any).storeProducts.dispatch).toHaveBeenCalledTimes(
          getProductByIdCalls
        );
      }
    );

  using
    .cases([null, false], ['46365c0c-9c48-49c4-a3d2-6db6165399a9', true])
    .it('setTrimbleId', (returnedTrimbleId, buttonEnabledState) => {
      store.setState({
        ...mockedState,
        TrimbleId: { trimbleId: returnedTrimbleId }
      });
      component.currentError = undefined;

      component.setTrimbleId();

      expect(component.foundTrimbleId).toEqual(returnedTrimbleId);
      expect(component.enablePrimaryButton).toEqual(buttonEnabledState);
    });

  using
    .cases(
      [null, null],
      [undefined, null],
      ['error', JSON.stringify('error')],
      [{ errorMessage: 'error' }, JSON.stringify({ errorMessage: 'error' })]
    )
    .it('setError', (mockedError, expectedCurrentError) => {
      store.setState({
        ...mockedState,
        Error: { error: mockedError }
      });
      component.boundObjectName = 'bndObjName';
      window[component.boundObjectName] = {
        setErrorCode(param: string) {
          return param;
        }
      };
      spyOn(window[component.boundObjectName], 'setErrorCode').and.callFake(
        () => {}
      );
      spyOn((component as any).handlerService, 'handleError').and.callFake(
        () => {}
      );

      component.setError();

      expect(component.currentError).toEqual(expectedCurrentError);
      expect(
        window[component.boundObjectName].setErrorCode
      ).toHaveBeenCalledTimes(1);
      expect(
        (component as any).handlerService.handleError
      ).toHaveBeenCalledTimes(1);
    });
});
