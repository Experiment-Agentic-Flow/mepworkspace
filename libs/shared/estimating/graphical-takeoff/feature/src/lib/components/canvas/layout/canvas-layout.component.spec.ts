import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { IOutputData, SplitAreaDirective, SplitComponent } from 'angular-split';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { CanvasLayoutComponent, SIZES_STORAGE_KEY } from './canvas-layout.component';

describe('CanvasLayoutComponent', () => {
  let localStorageService: LocalStorageService;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

  beforeEach(() => {
    const localStoreMock: Record<string, any> = {};
    localStorageService = MockService(LocalStorageService, {
      get: jest.fn().mockImplementation((key: string) => localStoreMock[key]),
      set: jest.fn().mockImplementation((key: string, value: any) => (localStoreMock[key] = value)),
    });

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      isInAppMeasurementSummaryEnabled: signal(true),
    });

    TestBed.configureTestingModule({
      declarations: [CanvasLayoutComponent, MockComponent(SplitComponent), MockDirective(SplitAreaDirective)],
      providers: [
        { provide: LocalStorageService, useValue: localStorageService },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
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
    it('should get sizes from local storage if available', () => {
      localStorageService.set(SIZES_STORAGE_KEY, [300, '*']);

      createComponent();

      expect(component.sizes).toEqual([300, '*']);
    });

    it('should set default sizes if not available in local storage', () => {
      createComponent();

      expect(component.sizes).toEqual([225, '*']);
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

  describe('onDragEnd', () => {
    it('should remember sizes and save to local storage', () => {
      createComponent();
      const dragEndData = { sizes: [500, '*'] } as IOutputData;

      component.onDragEnd(dragEndData);

      expect(component.sizes).toEqual([500, '*']);
      expect(localStorageService.get(SIZES_STORAGE_KEY)).toEqual([500, '*']);
    });
  });

  describe('displayMeasurementSummaryPanel', () => {
    [true, false].forEach((isInAppMeasurementSummaryEnable) => {
      it(`should be set to ${isInAppMeasurementSummaryEnable} if feature flag is ${isInAppMeasurementSummaryEnable ? 'enable' : 'disabled'}`, () => {
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'isInAppMeasurementSummaryEnabled')
          .mockReturnValue(isInAppMeasurementSummaryEnable);

        createComponent();

        expect(component.displayMeasurementSummaryPanel()).toBe(isInAppMeasurementSummaryEnable);
      });
    });
  });
});
