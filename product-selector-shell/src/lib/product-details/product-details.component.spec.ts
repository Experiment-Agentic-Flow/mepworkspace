/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductDetailsComponent } from './product-details.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { SharedDevextremeTestDoublesModule } from '@contentselectorworkspacenew/shared/devextreme-test-doubles';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import {
  ErrorState,
  ProductsState,
  FiltersState,
  TrimbleIdState
} from '../+state/ps-shell.reducer';
import { Store } from '@ngrx/store';
import { stringEmpty, Product } from '@contentselectorworkspacenew/ps/util';
import { of } from 'rxjs';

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
    editProduct: null,
    error: undefined,
    editTrimbleId: stringEmpty
  },
  TrimbleId: {
    trimbleId: stringEmpty
  }
};

const product: Product = {
  category: 'PUMP',
  type: 'unknown',
  manufacturerId: 'unknown',
  productLineId: '',
  id: '34e842a2-ff96-42f1-a06d-e6a366b6e89e',
  name: '',
  diameter2Description: 'unknown',
  diameter2DisplayingValue: 'unknown',
  diameter2: 'unknown',
  minimumMediumTemperature: 'unknown',
  maximumMediumTemperature: 'unknown',
  temperatureRange: 'unknown',
  articleNumber: 'unknown',
  gtin: 'unknown',
  trimbimUrl: 'unknown',
  specification: 'unknown',
  etim: 'unknown',
  controlType: 'unknown',
  portToPortLength: NaN,
  portToPortLengthDisplayingValue: 'unknown',
  nominalVolumeFlowRate: 'unknown',
  connectionType: 'unknown',
  motorPower: 'unknown',
  dischargeHead: 'unknown',
  manufacturerName: '-',
  diameter1Description: 'unknown',
  diameter1DisplayingValue: 'unknown',
  diameter1: 'unknown',
  valveAngle: 'unknown',
  pressureStage: 'unknown',
  image: 'assets/no-image.png',
  maximumPressureDifference: 'unknown'
};

describe('ProductDetailsComponent', () => {
  let store: MockStore<{
    Error: ErrorState;
    Products: ProductsState;
    Filters: FiltersState;
    TrimbleId: TrimbleIdState;
  }>;

  let component: ProductDetailsComponent;
  let fixture: ComponentFixture<ProductDetailsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ProductDetailsComponent],
      imports: [
        HttpClientTestingModule,
        SharedDevextremeTestDoublesModule,
        TranslocoTestingModule
      ],
      providers: [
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
    store = TestBed.get<
      Store<{
        Error: ErrorState;
        Products: ProductsState;
        Filters: FiltersState;
        TrimbleId: TrimbleIdState;
      }>
    >(Store);
    fixture = TestBed.createComponent(ProductDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('view 3D', () => {
    component.showImage = true;
    component.view3D();
    expect(component.showImage).toBe(false);
  });

  it('view Image', () => {
    component.showImage = false;
    component.viewImage();
    expect(component.showImage).toBe(true);
  });

  it('ngOnInit', () => {
    expect(component.entity).toBe(null);
    expect(component.tabs[component.index3D].disabled).toBe(false);
    expect(component.selectedIndex).toEqual(component.index3D);
    expect(component.showImage).toBe(false);
  });

  it('tabPanelSectionChanged when 3D tab is enabled', () => {
    component.tabs[1].disabled = true;
    component.tabPanelSectionChanged();
    expect(component.defaultIndex).toEqual(component.index3D);
  });

  it('tabPanelSectionChanged when 3D tab is disabled', () => {
    component.tabPanelSectionChanged();
    expect(component.defaultIndex).toEqual(component.index3D);
  });

  it('Test if selected product does not have trimbim url', () => {
    spyOn((component as any).productsStore, 'pipe').and.returnValue(
      of(product)
    );
    component.ngOnInit();
    expect(component.tabs[1].disabled).toBe(true);
  });
});
