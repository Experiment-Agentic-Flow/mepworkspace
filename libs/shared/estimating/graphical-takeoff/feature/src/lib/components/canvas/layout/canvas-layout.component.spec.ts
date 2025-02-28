import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MeasurementsApi } from '@hcworkspace/shared/estimating/measurements/api';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { IOutputData, SplitAreaDirective, SplitComponent } from 'angular-split';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import {
  CanvasLayoutComponent,
  HORIZONTAL_SIZES_STORAGE_KEY,
  VERTICAL_SIZES_STORAGE_KEY,
} from './canvas-layout.component';

describe('CanvasLayoutComponent', () => {
  let localStorageService: LocalStorageService;
  let measurementsApi: MeasurementsApi;

  beforeEach(() => {
    const localStoreMock: Record<string, any> = {};
    localStorageService = MockService(LocalStorageService, {
      get: jest.fn().mockImplementation((key: string) => localStoreMock[key]),
      set: jest.fn().mockImplementation((key: string, value: any) => (localStoreMock[key] = value)),
    });

    measurementsApi = MockService(MeasurementsApi, {
      isSummaryOpen: signal(true),
    });

    TestBed.configureTestingModule({
      declarations: [CanvasLayoutComponent, MockComponent(SplitComponent), MockDirective(SplitAreaDirective)],
      providers: [
        { provide: LocalStorageService, useValue: localStorageService },
        { provide: MeasurementsApi, useValue: measurementsApi },
      ],
    });
  });

  let component: CanvasLayoutComponent;
  let fixture: ComponentFixture<CanvasLayoutComponent>;

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(CanvasLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  describe('constructor', () => {
    it('should get horizontal sizes from local storage if available', () => {
      localStorageService.set(HORIZONTAL_SIZES_STORAGE_KEY, [300, '*']);

      createComponent();

      expect(component.horizontalSizes).toEqual([300, '*']);
    });

    it('should set default horizontal sizes if not available in local storage', () => {
      createComponent();

      expect(component.horizontalSizes).toEqual([225, '*']);
    });

    it('should get vertical sizes from local storage if available', () => {
      localStorageService.set(VERTICAL_SIZES_STORAGE_KEY, [300, '*']);

      createComponent();

      expect(component.verticalSizes).toEqual([300, '*']);
    });

    it('should set default vertical sizes if not available in local storage', () => {
      createComponent();

      expect(component.verticalSizes).toEqual(['*', 400]);
    });
  });

  describe('onLeftPanelCloseClick', () => {
    it('should emit leftPanelClose', () => {
      createComponent();
      jest.spyOn(component.leftPanelClose, 'emit').mockImplementation(() => {});

      component.onLeftPanelCloseClick();

      expect(component.leftPanelClose.emit).toHaveBeenCalled();
    });
  });

  describe('onHorizontalDragEnd', () => {
    it('should remember horizontal sizes and save to local storage', () => {
      createComponent();
      const dragEndData = { sizes: [500, '*'] } as IOutputData;

      component.onHorizontalDragEnd(dragEndData);

      expect(component.horizontalSizes).toEqual([500, '*']);
      expect(localStorageService.get(HORIZONTAL_SIZES_STORAGE_KEY)).toEqual([500, '*']);
    });
  });

  describe('onVerticalDragEnd', () => {
    it('should remember vertical sizes and save to local storage', () => {
      createComponent();
      const dragEndData = { sizes: ['*', 600] } as IOutputData;

      component.onVerticalDragEnd(dragEndData);

      expect(component.verticalSizes).toEqual(['*', 600]);
      expect(localStorageService.get(VERTICAL_SIZES_STORAGE_KEY)).toEqual(['*', 600]);
    });
  });

  describe('isBottomPanelOpen', () => {
    [true, false].forEach((isSummaryOpen) => {
      it(`should be set to ${isSummaryOpen} if measurement summary is ${isSummaryOpen ? 'open' : 'closed'}`, () => {
        jest.spyOn(measurementsApi, 'isSummaryOpen').mockReturnValue(isSummaryOpen);

        createComponent();

        expect(component.isBottomPanelOpen()).toBe(isSummaryOpen);
      });
    });
  });
});
