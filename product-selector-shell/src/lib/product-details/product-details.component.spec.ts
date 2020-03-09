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
import { DataAccessMsdsService } from '@contentselectorworkspacenew/shared/data-access-msds';
import { HttpClient } from '@angular/common/http';
import { WebglViewer } from '@technology/webgl-viewer/dist/esnext/Viewer/WebglViewer';
import {
  WebglViewerPlugin,
  LoadOptions
} from '@technology/webgl-viewer/dist/esnext/interfaces';
import { of } from 'rxjs/internal/observable/of';
import { using } from 'jasmine-test-cases';
import { ElementRef } from '@angular/core';
import { cold, hot } from 'jasmine-marbles';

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
        },
        {
          provide: 'msdsApiUrl',
          useValue: ''
        },
        // {provide: WebglViewer,
        // useClass: MockWebGlViewer},
        DataAccessMsdsService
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

  it('onComponentCreate', () => {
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

  it('tabPanelSectionChanged when 3D tab is disabled - selected tab 3D', () => {
    component.selectedIndex = component.index3D;
    component.tabs[1].disabled = false;
    spyOn(component, 'view3D');
    component.hideWebGlViewer = true;

    component.tabPanelSectionChanged();

    expect(component.defaultIndex).toEqual(component.index3D);
    expect(component.view3D).toHaveBeenCalledTimes(1);
    expect(component.hideWebGlViewer).toBe(false);
  });

  it('tabPanelSectionChanged when 3D tab is disabled - selected tab image', () => {
    component.selectedIndex = component.indexImage;
    component.tabs[1].disabled = false;
    spyOn(component, 'viewImage');
    component.hideWebGlViewer = false;

    component.tabPanelSectionChanged();

    expect(component.defaultIndex).toEqual(component.indexImage);
    expect(component.viewImage).toHaveBeenCalledTimes(1);
    expect(component.hideWebGlViewer).toBe(true);
  });

  it('geoViewerBlob', () => {
    spyOn((component as any).httpClient, 'get').and.returnValue(
      hot('a', { a: 'returnValue' })
    );
    expect((component as any).geoViewerBlob('url')).toBeObservable(
      cold('a', { a: 'returnValue' })
    );
  });

  it('getGeometryAsFile', () => {
    spyOn(component as any, 'geoViewerBlob').and.returnValue(
      hot('a', { a: new Blob() })
    );
    expect((component as any).getGeometryAsFile('url')).toBeObservable(
      cold('a', { a: new File([new Blob()], component.trimBimName) })
    );
    expect((component as any).geoViewerBlob).toHaveBeenCalledWith('url');
  });

  it('unloadWebGlViewer - valid viewerParent', () => {
    component.viewer = { unload() {} } as any;
    spyOn(component.viewer, 'unload').and.returnValue(
      new Promise((resolve, reject) => {
        resolve();
        reject();
      })
    );
    const element = document.createElement('div');
    element.appendChild(document.createElement('div'));
    component.viewerParent = new ElementRef(element);
    component.unloadWebGlViewer();
    expect(component.viewer.unload).toHaveBeenCalledTimes(1);
  });

  using
    .cases(['unknown', 0], ['validUrl', 1])
    .it('loadWebGlViewer', (trimbimUrl, loadHaveBeenCalledTimes) => {
      component.viewerParent = new ElementRef(document.createElement('div'));
      spyOn(component.viewerParent.nativeElement, 'appendChild');
      spyOn(component as any, 'getGeometryAsFile').and.returnValue(
        hot('a', { a: new File([], 'filename') })
      );
      component.viewer = {
        // tslint:disable-next-line: variable-name
        load(_file: File, _settings: LoadOptions): Promise<never> {
          return null;
        }
      } as any;
      component.entity = product;
      component.entity.trimbimUrl = trimbimUrl;
      spyOn(component.viewer, 'load').and.returnValue(
        new Promise((resolve, reject) => {
          resolve();
          reject();
        })
      );

      component.loadWebGlViewer();
      expect((component as any).getGeometryAsFile).toHaveBeenCalledTimes(
        loadHaveBeenCalledTimes
      );
      // TODO: altough in coverage we see that method is called, the spy doesn't work
      // expect(component.viewer.load).toHaveBeenCalledTimes(
      //   loadHaveBeenCalledTimes
      // );
    });
  using
    .cases(
      [null, 0, 0, false, 1, 0, 0, 1, false, 0],
      [null, 1, 1, false, 0, 1, 0, 1, false, 1],
      [{ ...product, trimbimUrl: 'unknown' }, 0, 0, false, 1, 0, 0, 0, true, 0],
      [
        { ...product, trimbimUrl: 'validUrl' },
        0,
        0,
        true,
        1,
        0,
        1,
        1,
        false,
        0
      ],
      [{ ...product, trimbimUrl: 'validUrl' }, 1, 0, true, 0, 1, 1, 1, false, 1]
    )
    .it(
      'setEntityAnSelectTab',
      (
        entity,
        selectedIndex,
        defaultIndex,
        tab3DStatus,
        viewImageCalledTimes,
        view3DCalledTimes,
        loadWebGlCalledTimes,
        unloadWebGlCalledTimes,
        tab3DExpectedStatus,
        expectedSelectedindex
      ) => {
        component.selectedIndex = selectedIndex;
        component.defaultIndex = defaultIndex;
        store.setState({
          ...mockedState,
          Products: { ...mockedState.Products, selectedProduct: entity }
        });
        spyOn(component, 'loadWebGlViewer');
        spyOn(component, 'unloadWebGlViewer');
        spyOn(component, 'viewImage');
        spyOn(component, 'view3D');
        component.tabs[component.index3D].disabled = tab3DStatus;

        (component as any).setEntityAndSelectTab();

        expect(component.viewImage).toHaveBeenCalledTimes(viewImageCalledTimes);
        expect(component.view3D).toHaveBeenCalledTimes(view3DCalledTimes);
        setTimeout(() => {
          expect(component.loadWebGlViewer).toHaveBeenCalledTimes(
            loadWebGlCalledTimes
          );
          expect(component.unloadWebGlViewer).toHaveBeenCalledTimes(
            unloadWebGlCalledTimes
          );
        }, 100);
        expect(component.tabs[component.index3D].disabled).toBe(
          tab3DExpectedStatus
        );
        expect(component.selectedIndex).toBe(expectedSelectedindex);
      }
    );
});
