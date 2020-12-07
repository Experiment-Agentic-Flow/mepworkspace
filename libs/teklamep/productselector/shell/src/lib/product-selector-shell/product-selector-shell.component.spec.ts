/*
 * Copyright (c) Trimble Inc. All rights reserved
 */
import '@angular/localize/init';

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductSelectorShellComponent } from './product-selector-shell.component';
import { FiltersComponent } from '../filters/filters.component';
import { ProductDetailsComponent } from '../product-details/product-details.component';
import { ProductListComponent } from '../product-list/product-list.component';
import { TeklamepSharedButtonsModule } from '@hcworkspace/teklamep/shared/buttons';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { TeklamepSharedUtilsPipesMarkTextModule } from '@hcworkspace/teklamep/shared/utils/pipes/mark-text';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { ErrorHandler } from '@angular/core';
import { TeklamepSharedLoadingScreenModule } from '@hcworkspace/teklamep/shared/loading-screen';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';
import { Store } from '@ngrx/store';
import { TrimbleIdState, FiltersState, ProductsState, ErrorState } from '../+state/productselector-shell.reducer';
import { stringEmpty, Product } from '@hcworkspace/teklamep/productselector/util';
import * as fromPSShellAction from '../+state/productselector-shell.actions';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { AptrinsicService } from '@hcworkspace/teklamep/productselector/gainsight';
import { HttpErrorResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { UserDetails } from '@hcworkspace/teklamep/shared/user-info';
import { IdentifyService } from '@hcworkspace/teklamep/shared/gainsight';

const testProduct: Product = {
  manufacturerName: 'manufacurer_test_name',
  diameter1Description: 'dimeter_description_test_1',
  diameter1DisplayingValue: 'dimeter_display_test_1',
  diameter1: 'diameter_test_1',
  diameter2Description: 'dimeter_description_test_2',
  diameter2DisplayingValue: 'dimeter_display_test_2',
  diameter2: 'diameter_test_2',
  valveAngle: 'valve_angle_test',
  pressureStage: 'pressure_test',
  image: 'image_test',
  maximumPressureDifference: 'perssure_test',
  temperatureRange: 'temperature_test',
  minimumMediumTemperature: 'min_temperature_test',
  maximumMediumTemperature: 'max_temperature_test',
  articleNumber: 'article_test',
  gtin: 'gtin_test',
  trimbimUrl: 'url_test',
  type: 'type_test',
  specification: 'specification_test',
  portToPortLength: 3,
  portToPortLengthDisplayingValue: 'port_test',
  controlType: 'control_type_test',
  etim: 'etim_test',
  nominalVolumeFlowRate: 'flow_rate_test',
  connectionType: 'connecting_type_test',
  motorPower: 'power_test',
  dischargeHead: 'discharge_test',
  manufacturerId: 'manufacturer_id_test',
  productLineId: 'product_line_id_test',
  category: 'category_test',
  id: 'id_test',
  name: 'name_test'
};

const mockedState = {
  Error: {
    error: null,
    warning: null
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
    error: undefined,
    areFiltersDisabled: false
  },
  Products: {
    lastLoadedProducts: [],
    showProductListLoadingScreen: false,
    selectedProduct: testProduct,
    editProduct: null,
    error: undefined,
    editTrimbleId: stringEmpty
  },
  TrimbleId: {
    trimbleId: stringEmpty
  },
  UserInfo: {
    user: {
      country: stringEmpty,
      email: stringEmpty,
      firstName: stringEmpty,
      id: stringEmpty,
      lastName: stringEmpty,
      signUpDate: 0
    }
  }
};

describe('ProductSelectorShellComponent', () => {
  let store: MockStore<{
    Error: ErrorState;
    Products: ProductsState;
    Filters: FiltersState;
    TrimbleId: TrimbleIdState;
    UserInfo: fromSharedState.UserInfoState;
  }>;

  let component: ProductSelectorShellComponent;
  let fixture: ComponentFixture<ProductSelectorShellComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ProductSelectorShellComponent, FiltersComponent, ProductDetailsComponent, ProductListComponent],
      imports: [
        TranslocoTestingModule,
        DevextremeTestDoublesModule,
        TeklamepSharedButtonsModule,
        TeklamepSharedUtilsPipesMarkTextModule,
        TeklamepSharedLoadingScreenModule,
        HttpClientTestingModule
      ],
      providers: [
        ErrorHandlerService,
        AptrinsicService,
        { provide: ErrorHandler, useClass: ErrorHandlerService },
        {
          provide: 'msdsApiUrl',
          useValue: stringEmpty
        },
        {
          provide: 'trimbleIdentityUrl',
          useValue: stringEmpty
        },
        provideMockStore({ initialState: mockedState }),
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false }
          }
        }
      ]
    }).compileComponents();
    store = TestBed.inject<
      Store<{
        Error: ErrorState;
        Products: ProductsState;
        Filters: FiltersState;
        TrimbleId: TrimbleIdState;
        UserInfo: fromSharedState.UserInfoState;
      }>
    >(Store) as MockStore<{
      Error: ErrorState;
      Products: ProductsState;
      Filters: FiltersState;
      TrimbleId: TrimbleIdState;
      UserInfo: fromSharedState.UserInfoState;
    }>;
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
    spyOnProperty(UserConfig, 'TrimbleIdForEdit').and.returnValue('test');

    (component as any).setPrimaryButtonText();

    expect(component.primaryButtonTextName).toEqual('edit');
  });

  it('check primary text button without value', () => {
    spyOnProperty(UserConfig, 'TrimbleIdForEdit').and.returnValue(null);

    (component as any).setPrimaryButtonText();

    expect(component.primaryButtonTextName).toEqual('place');
  });

  it('onInit', () => {
    spyOn(UserConfig, 'setBoundObject').and.callFake(() => stringEmpty);
    spyOn(component as any, 'setPrimaryButtonText');
    spyOn(component as any, 'setupGainsight');
    spyOn(component as any, 'setTrimbleId');
    spyOn(component as any, 'setSelectedItem');
    spyOn(component as any, 'setError');
    spyOn(component as any, 'tryLoadEditProduct');
    spyOn((component as any).userInfoStore, 'dispatch');

    component.ngOnInit();

    expect(UserConfig.setBoundObject).toHaveBeenCalledTimes(1);
    expect((component as any).setPrimaryButtonText).toHaveBeenCalledTimes(1);
    expect((component as any).setupGainsight).toHaveBeenCalledTimes(1);
    expect((component as any).setTrimbleId).toHaveBeenCalledTimes(1);
    expect((component as any).setSelectedItem).toHaveBeenCalledTimes(1);
    expect((component as any).setError).toHaveBeenCalledTimes(1);
    expect((component as any).tryLoadEditProduct).toHaveBeenCalledTimes(1);
    expect((component as any).userInfoStore.dispatch).toHaveBeenCalledWith(fromSharedState.getUserInfo());
  });

  using
    .cases([null, false], ['46365c0c-9c48-49c4-a3d2-6db6165399a9', true])
    .it('setTrimbleId', (returnedTrimbleId, buttonEnabledState) => {
      store.setState({
        ...mockedState,
        TrimbleId: { trimbleId: returnedTrimbleId }
      });

      component.boundObjectName = 'bndObjName';
      window[component.boundObjectName] = {
        getSelectionResult(param: string) {
          return param;
        }
      };

      (component as any).currentError = undefined;

      (component as any).setTrimbleId();

      expect(component.foundTrimbleId).toEqual(returnedTrimbleId);
      expect(component.enablePrimaryButton).toEqual(buttonEnabledState);
      expect(component.parsedValue).toEqual(JSON.stringify({ trimble_id: returnedTrimbleId }));
    });

  it('setTrimbleId - parent window', () => {
    const returnedTrimbleId = '46365c0c-9c48-49c4-a3d2-6db6165399a9';
    const buttonEnabledState = true;
    const trimbimUrl = 'url_test';
    store.setState({
      ...mockedState,
      TrimbleId: { trimbleId: returnedTrimbleId }
    });

    component.boundObjectName = 'bndObjName';
    window[component.boundObjectName] = undefined;

    (component as any).currentError = undefined;

    (component as any).setTrimbleId();

    expect(component.foundTrimbleId).toEqual(returnedTrimbleId);
    expect(component.enablePrimaryButton).toEqual(buttonEnabledState);
    expect(component.parsedValue).toEqual(JSON.stringify({ trimble_id: returnedTrimbleId, trimbim_url: trimbimUrl }));
  });

  it('setError - no bount onj', () => {
    const mockedError = new HttpErrorResponse({ error: 'unauthorized', status: 401 });
    const expectedCurrentError = JSON.stringify(new HttpErrorResponse({ error: 'unauthorized', status: 401 }));
    component.boundObjectName = 'bndObjName';
    window[component.boundObjectName] = undefined;

    spyOn((component as any).handlerService, 'handleError');
    spyOn(component as any, 'sendErrorHandlingInfo');
    spyOn(component as any, 'disableUiInteractions');

    (component as any).currentError = undefined;

    // when error is changed in state, the subscribe from setError will be triggerd
    store.setState({
      ...mockedState,
      Error: { ...mockedState.Error, error: mockedError }
    });

    expect((component as any).currentError).toEqual(expectedCurrentError);
    expect((component as any).handlerService.handleError).toHaveBeenCalledTimes(1);
    expect((component as any).sendErrorHandlingInfo).toHaveBeenCalledTimes(1);

    expect((component as any).disableUiInteractions).toHaveBeenCalled();
    expect((component as any).sendErrorHandlingInfo).toHaveBeenCalledWith(
      mockedError.status.toString(),
      mockedError.status === 404 ? AptrinsicService.tagWarning : AptrinsicService.tagError
    );
  });

  using
    .cases(
      [null, undefined, 0, 0, 0],
      [undefined, undefined, 0, 0, 0],
      ['error', undefined, 0, 0, 1],
      [{ errorMessage: 'error' }, undefined, 0, 0, 1],
      [
        new HttpErrorResponse({ error: 'unauthorized', status: 401 }),
        JSON.stringify(new HttpErrorResponse({ error: 'unauthorized', status: 401 })),
        1,
        1,
        1
      ],
      [
        new HttpErrorResponse({ error: 'forbidden', status: 403 }),
        JSON.stringify(new HttpErrorResponse({ error: 'forbidden', status: 403 })),
        1,
        1,
        1
      ],
      [new HttpErrorResponse({ error: 'not found', status: 404 }), undefined, 0, 1, 1]
    )
    .it(
      'setError',
      (mockedError, expectedCurrentError, setErrorCodeCalledTimes, sendErrorInfoCalledTimes, handleErrorCallTimes) => {
        component.boundObjectName = 'bndObjName';
        window[component.boundObjectName] = {
          setErrorCode(param: string) {
            return param;
          }
        };
        spyOn(window[component.boundObjectName], 'setErrorCode');
        spyOn((component as any).handlerService, 'handleError');
        spyOn(component as any, 'sendErrorHandlingInfo');
        spyOn(component as any, 'disableUiInteractions');

        (component as any).currentError = undefined;

        // when error is changed in state, the subscribe from setError will be triggerd
        store.setState({
          ...mockedState,
          Error: { ...mockedState.Error, error: mockedError }
        });

        expect((component as any).currentError).toEqual(expectedCurrentError);
        expect(window[component.boundObjectName].setErrorCode).toHaveBeenCalledTimes(setErrorCodeCalledTimes);
        expect((component as any).handlerService.handleError).toHaveBeenCalledTimes(handleErrorCallTimes);
        expect((component as any).sendErrorHandlingInfo).toHaveBeenCalledTimes(sendErrorInfoCalledTimes);
        if (sendErrorInfoCalledTimes === 1) {
          expect((component as any).disableUiInteractions).toHaveBeenCalled();
          expect((component as any).sendErrorHandlingInfo).toHaveBeenCalledWith(
            mockedError.status.toString(),
            mockedError.status === 404 ? AptrinsicService.tagWarning : AptrinsicService.tagError
          );
        }
      }
    );

  using
    .cases([null, 0], [{ name: 'warningName', type: 'warning' }, 1])
    .it('setError - warning', (mockedWarning, toggleWarningCalledTimes) => {
      spyOn((component as any).handlerService, 'toggleWarning');
      spyOn(component as any, 'sendErrorHandlingInfo');

      // when warning is changed in state, the subscribe from setError will be triggerd
      store.setState({
        ...mockedState,
        Error: { ...mockedState.Error, warning: mockedWarning }
      });

      expect((component as any).handlerService.toggleWarning).toHaveBeenCalledTimes(toggleWarningCalledTimes);
      expect((component as any).sendErrorHandlingInfo).toHaveBeenCalledTimes(toggleWarningCalledTimes);
    });

  using
    .cases(
      [null, fromPSShellAction.initializeFilters()],
      [undefined, fromPSShellAction.initializeFilters()],
      ['correct_id', fromPSShellAction.loadEditProduct({ trimbleId: 'correct_id' })]
    )
    .it('tryLoadEditProduct', (trimbleIdEditMode, dispatchParameter) => {
      spyOnProperty(UserConfig, 'TrimbleIdForEdit').and.returnValue(trimbleIdEditMode);

      // this make spyOn on all store
      spyOn((component as any).productStore, 'dispatch');

      (component as any).tryLoadEditProduct();

      expect((component as any).filterStore.dispatch).toHaveBeenCalledWith(dispatchParameter);
    });

  using
    .cases(
      [AptrinsicService.tagPlaceButtonName, AptrinsicService.tagPlaceButton],
      [AptrinsicService.tagEditButtonName, AptrinsicService.tagEditButton]
    )
    .it('clickedPrimaryButton', (buttonName, eventCalled) => {
      component.primaryButtonTextName = buttonName;

      spyOn((component as any).aptrinsicService, 'aptrinsicTrack');
      spyOn(component as any, 'sendSelectedItemInfo');
      spyOn(component as any, 'sendSelectedIndexInfo');

      component.primaryButtonClick();

      expect((component as any).aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(eventCalled, {});
      expect((component as any).sendSelectedItemInfo).toHaveBeenCalledTimes(1);
      expect((component as any).sendSelectedIndexInfo).toHaveBeenCalledTimes(1);
    });

  using.cases([false, 0], [true, 1]).it('clickedSecondaryButton', (primaryButtonEnabled, expectedCallTimes) => {
    spyOn((component as any).aptrinsicService, 'aptrinsicTrack');
    spyOn(component as any, 'sendSelectedItemInfo');
    spyOn(component as any, 'sendSelectedIndexInfo');

    component.enablePrimaryButton = primaryButtonEnabled;
    component.secondaryButtonClick();

    expect((component as any).aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(
      AptrinsicService.tagCancelButton,
      {}
    );
    expect((component as any).sendSelectedItemInfo).toHaveBeenCalledTimes(expectedCallTimes);
    expect((component as any).sendSelectedIndexInfo).toHaveBeenCalledTimes(expectedCallTimes);
  });

  it('sendSelectedItemInfo', () => {
    spyOn((component as any).aptrinsicService, 'aptrinsicTrack');

    (component as any).sendSelectedItemInfo();

    expect((component as any).aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(AptrinsicService.tagSelectedItem, {
      [AptrinsicService.tagCategory]: testProduct.category,
      [AptrinsicService.tagDiameter1]: testProduct.diameter1,
      [AptrinsicService.tagDiameter2]: testProduct.diameter2,
      [AptrinsicService.tagManufacturer]: testProduct.manufacturerName,
      [AptrinsicService.tagId]: testProduct.id
    });
  });

  it('disableUiInteractions', () => {
    spyOn((component as any).productStore, 'dispatch');

    (component as any).disableUiInteractions();

    expect((component as any).productStore.dispatch).toHaveBeenCalledWith(
      fromPSShellAction.selectProduct({ selectedProduct: null })
    );
    expect((component as any).filterStore.dispatch).toHaveBeenCalledWith(
      fromPSShellAction.changeFiltersDisabledStatus({ newValue: true })
    );
    expect((component as any).productStore.dispatch).toHaveBeenCalledWith(
      fromPSShellAction.showHideProductListLoadingScreen({ showProductListLoadingScreen: true })
    );
  });

  it('SetSelectedItem', () => {
    store.setState({
      ...mockedState,
      Products: { ...mockedState.Products, selectedProduct: testProduct }
    });

    (component as any).setSelectedItem();

    expect((component as any).selectedItem).toEqual(testProduct);
  });

  it('sendErrorHandlingInfo', () => {
    const info = 'testInfo';
    const type = 'testType';

    spyOn((component as any).aptrinsicService, 'aptrinsicTrack');

    (component as any).sendErrorHandlingInfo(info, type);

    expect((component as any).aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(AptrinsicService.tagErrorEvent, {
      [AptrinsicService.tagType]: type,
      [AptrinsicService.tagInfo]: info
    });
  });

  it('sendSelectedIndexInfo', () => {
    const index = 1;
    let pageNumber = Math.trunc(index / ProductListComponent.pageSize);
    spyOn((component as any).aptrinsicService, 'aptrinsicTrack');
    (component as any).selectedItem = { index };

    (component as any).sendSelectedIndexInfo();

    expect((component as any).aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(AptrinsicService.tagScrollBarUsed, {
      [AptrinsicService.tagPageNumber]: ++pageNumber,
      [AptrinsicService.tagSelectedElementIndex]: index
    });
  });

  it('SetupGainsight', () => {
    const testUserDetials: UserDetails = {
      country: 'mockCountry',
      email: 'test@mock.com',
      firstName: 'mockFirstName',
      id: 'mockId',
      lastName: 'mockLastName',
      signUpDate: 1234567890000
    };
    spyOn((component as any).identifyService, 'setupAptrinsic');

    store.setState({
      ...mockedState,
      UserInfo: { ...mockedState.UserInfo, user: testUserDetials }
    });

    (component as any).setupGainsight();

    expect((component as any).identifyService.setupAptrinsic).toHaveBeenCalledWith(
      testUserDetials,
      IdentifyService.defaultPSAccount
    );
  });
});
