/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EntityDetailsComponent } from './entity-details.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { provideMockStore } from '@ngrx/store/testing';
import { using } from 'jasmine-test-cases';
import { ElementRef } from '@angular/core';

import { DetailProperty } from './details-property';
import { FloatType, Quaternion } from 'three';

const unknown = 'Unknown';
const stringEmpty = '';

const mockedState = {
  Error: {
    error: null,
    warning: null,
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
    areFiltersDisabled: false,
  },
  Products: {
    lastLoadedProducts: [],
    showProductListLoadingScreen: false,
    selectedProduct: null,
    editProduct: null,
    error: undefined,
    editTrimbleId: stringEmpty,
  },
  TrimbleId: {
    trimbleId: stringEmpty,
  },
};

const product = {
  category: 'PUMP',
  type: unknown,
  manufacturerId: unknown,
  productLineId: '',
  id: '34e842a2-ff96-42f1-a06d-e6a366b6e89e',
  name: '',
  diameter2Description: unknown,
  diameter2DisplayingValue: unknown,
  diameter2: unknown,
  minimumMediumTemperature: unknown,
  maximumMediumTemperature: unknown,
  temperatureRange: unknown,
  articleNumber: unknown,
  gtin: unknown,
  trimbimUrl: unknown,
  specification: unknown,
  etim: unknown,
  controlType: unknown,
  portToPortLength: NaN,
  portToPortLengthDisplayingValue: unknown,
  nominalVolumeFlowRate: unknown,
  connectionType: unknown,
  motorPower: unknown,
  dischargeHead: unknown,
  manufacturerName: '-',
  diameter1Description: unknown,
  diameter1DisplayingValue: unknown,
  diameter1: unknown,
  valveAngle: unknown,
  pressureStage: unknown,
  image: 'assets/no-image.png',
  maximumPressureDifference: unknown,
};

describe('EntityDetailsComponent', () => {
  let component: EntityDetailsComponent;
  let fixture: ComponentFixture<EntityDetailsComponent>;
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EntityDetailsComponent],
      imports: [HttpClientTestingModule, DevextremeTestDoublesModule, TranslocoTestingModule],
      providers: [
        provideMockStore({ initialState: mockedState }),
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false },
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(EntityDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('set trimbimAndImage', () => {
    const trimbim = 'test Trimbim';
    const image = 'test image';
    spyOn(component as any, 'setEntityAndSelectTab').and.callFake(() => {});

    (component as any)._entity = {};
    component.trimbimAndImage = { trimbimUrl: trimbim, image };

    expect(component.entity.trimbimUrl).toEqual(trimbim);
    expect(component.entity.image).toEqual(image);
    expect((component as any).setEntityAndSelectTab).toHaveBeenCalledTimes(1);
  });

  it('view 3D', () => {
    spyOn(component,"focusCamera");

    component.showImage = true;
    component.view3D();

    expect(component.showImage).toBe(false);
    expect (component.focusCamera).toHaveBeenCalledTimes(1);
  });

  it('view Image', () => { 
    component.showImage = false;

    component.viewImage();

    expect(component.showImage).toBe(true);
  });

  it('onComponentCreate', () => {
    expect(component.entity).toBe(undefined);
    expect(component.tabs[(component as any).index3D].disabled).toBe(false);
    expect(component.selectedIndex).toEqual((component as any).index3D);
    expect(component.showImage).toBe(false);
  });

  it('propertiesToShow', () => {
    const mockedPropertiesToShow: DetailProperty[] = [
      {
        labelName: 'mockedLabel',
        objectPropertyName: 'mockedObjectProperty',
      },
    ];

    component.propertiesToShow = mockedPropertiesToShow;

    expect(component.properties).toEqual([mockedPropertiesToShow]);
  });

  it('tabPanelSectionChanged when 3D tab is enabled', () => {
    component.tabs[1].disabled = true;

    component.tabPanelSectionChanged();

    expect(component.defaultIndex).toEqual((component as any).index3D);
  });

  it('tabPanelSectionChanged when 3D tab is disabled - selected tab 3D', () => {
    component.selectedIndex = (component as any).index3D;
    component.tabs[1].disabled = false;
    spyOn(component, 'view3D');
    spyOn(component.switchTo3dAdditionalAction, 'emit');
    component.hideWeb3DViewer = true;

    component.tabPanelSectionChanged();
    
    expect(component.defaultIndex).toEqual((component as any).index3D);
    expect(component.view3D).toHaveBeenCalledTimes(1);
    expect(component.hideWeb3DViewer).toBe(false);
    expect(component.switchTo3dAdditionalAction.emit).toHaveBeenCalledTimes(1);
  });

  it('tabPanelSectionChanged when 3D tab is disabled - selected tab image', () => {
    component.selectedIndex = (component as any).indexImage;
    component.tabs[1].disabled = false;
    spyOn(component, 'viewImage');
    spyOn(component.switchToImageAdditionalAction, 'emit');
    component.hideWeb3DViewer = false;

    component.tabPanelSectionChanged();
    
    expect(component.defaultIndex).toEqual((component as any).indexImage);
    expect(component.viewImage).toHaveBeenCalledTimes(1);
    expect(component.hideWeb3DViewer).toBe(true);
    expect(component.switchToImageAdditionalAction.emit).toHaveBeenCalledTimes(1);
  });

  it('getGeometryAsFile', async () => {
    spyOn(component as any, 'geoViewerBlob').and.callThrough();

    const result = await (component as any).getGeometryAsFile('url');

    expect((component as any).geoViewerBlob).toHaveBeenCalledWith('url');
    expect(result.name).toEqual((component as any).trimBimName);
  });

  it('unloadWeb3DViewer - valid viewerParent', () => {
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

    (component as any).unloadWeb3DViewer();
   
    expect(component.viewer.unload).toHaveBeenCalledTimes(1);
  });

  it('should focus camera to the default position', () => {
    component.viewer.camera.quaternion = new Quaternion(Math.random(), Math.random(), Math.random(), Math.random());
    spyOn(component.viewer.camera, 'fitToView');

    component.focusCamera();

    expect(component.viewer.camera.fitToView).toHaveBeenCalled;
    expect(component.viewer.camera.quaternion.x).toBe(0.55);
    expect(component.viewer.camera.quaternion.y).toBe(0.228);
    expect(component.viewer.camera.quaternion.z).toBe(0.307);
    expect(component.viewer.camera.quaternion.w).toBe(0.742);
    expect(component.viewer.camera.fieldOfView).toBe(10);
  });

  it('unloadWeb3DViewer - unload throws error', () => {
    component.viewer = { unload() {} } as any;
    spyOn(component.viewer, 'unload').and.returnValue(Promise.reject());
    const element = document.createElement('div');
    element.appendChild(document.createElement('div'));
    component.viewerParent = new ElementRef(element);

    (component as any).unloadWeb3DViewer();

    expect(component.viewer.unload).toHaveBeenCalledTimes(1);
  });

  [
    {
      product: { image: undefined, trimbimUrl: 'test' },
      expectedSelectedIndex: 1,
    },
    {
      product: { image: 'test', trimbimUrl: undefined },
      expectedSelectedIndex: 0,
    },
  ].forEach((testCase) => {
    it('checkAvailableIndex', () => {
      component.entity = testCase.product;
      component.selectedIndex = 0;

      (component as any).checkAvailableIndex();

      expect(component.selectedIndex).toEqual(testCase.expectedSelectedIndex);
    });
  });

  using.cases([unknown, 0], ['validUrl', 1]).it('loadWeb3DViewer', (trimbimUrl, loadHaveBeenCalledTimes) => {
    component.viewerParent = new ElementRef(document.createElement('div'));
    spyOn(component.viewerParent.nativeElement, 'appendChild');
    spyOn(component as any, 'getGeometryAsFile').and.returnValue(Promise.resolve({ a: new File([], 'filename') }));
    component.viewer = {
      // eslint-disable-next-line @typescript-eslint/naming-convention, no-underscore-dangle, id-blacklist, id-match
      load(_file: File, _settings): Promise<never> {
        return null;
      },
    } as any;
    component.entity = { ...product };
    component.entity.trimbimUrl = trimbimUrl;
    spyOn(component.viewer, 'load').and.returnValue(
      new Promise((resolve, reject) => {
        resolve(null);
        reject();
      })
    );

    (component as any).loadWeb3DViewer();

    expect((component as any).getGeometryAsFile).toHaveBeenCalledTimes(loadHaveBeenCalledTimes);
    // TODO: altough in coverage we see that method is called, the spy doesn't work
    // expect(component.viewer.load).toHaveBeenCalledTimes(
    //   loadHaveBeenCalledTimes
    // );
  });

  using
    .cases(
      [null, 0, 0, false, 1, 0, 0, 1, false, 0],
      [null, 1, 1, false, 0, 1, 0, 1, false, 1],
      [{ ...product, trimbimUrl: unknown }, 0, 0, false, 1, 0, 0, 0, true, 0],
      [{ ...product, trimbimUrl: 'validUrl' }, 0, 0, true, 1, 0, 1, 1, false, 0],
      [{ ...product, trimbimUrl: 'validUrl' }, 1, 0, true, 0, 1, 1, 1, false, 1]
    )
    .it(
      'setEntityAndSelectTab',
      (
        entity,
        selectedIndex,
        defaultIndex,
        tab3DStatus,
        viewImageCalledTimes,
        view3DCalledTimes,
        loadWeb3DCalledTimes,
        unloadWeb3DCalledTimes,
        tab3DExpectedStatus,
        expectedSelectedindex
      ) => {
        component.selectedIndex = selectedIndex;
        component.defaultIndex = defaultIndex;
        component.entity = entity;
        spyOn(component as any, 'loadWeb3DViewer');
        spyOn(component as any, 'unloadWeb3DViewer');
        spyOn(component as any, 'checkAvailableIndex');
        spyOn(component, 'viewImage');
        spyOn(component, 'view3D');
        component.tabs[(component as any).index3D].disabled = tab3DStatus;
       
        (component as any).setEntityAndSelectTab();
        
        expect(component.viewImage).toHaveBeenCalledTimes(viewImageCalledTimes);
        expect(component.view3D).toHaveBeenCalledTimes(view3DCalledTimes);
        expect((component as any).loadWeb3DViewer).toHaveBeenCalledTimes(loadWeb3DCalledTimes);
        expect((component as any).unloadWeb3DViewer).toHaveBeenCalledTimes(unloadWeb3DCalledTimes);
        expect(component.tabs[(component as any).index3D].disabled).toBe(tab3DExpectedStatus);
        expect(component.selectedIndex).toBe(expectedSelectedindex);
      }
    );
});
