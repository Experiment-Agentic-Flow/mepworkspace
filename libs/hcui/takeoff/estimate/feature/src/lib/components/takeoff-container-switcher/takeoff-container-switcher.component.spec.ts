import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TakeoffContainerType } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffContainerSwitcherComponent } from './takeoff-container-switcher.component';

class MockFeatureFlagsApi {
  getFlagStatus = jest.fn();
}
class MockEstimatesApi {
  selectedEstimate = jest.fn();
}
class MockDrawingsApi {
  selectedDrawing = jest.fn();
}
class MockCoreTakeoffFacade {
  activeTakeoff = jest.fn();
}
describe('TakeoffContainerSwitcherComponent', () => {
  let component: TakeoffContainerSwitcherComponent;
  let fixture: ComponentFixture<TakeoffContainerSwitcherComponent>;
  let featureFlagsApi: MockFeatureFlagsApi;
  let estimatesApi: MockEstimatesApi;
  let drawingsApi: MockDrawingsApi;
  let coreTakeoffFacade: MockCoreTakeoffFacade;

  beforeEach(() => {
    featureFlagsApi = { getFlagStatus: jest.fn() };
    estimatesApi = { selectedEstimate: jest.fn() };
    drawingsApi = { selectedDrawing: jest.fn() };
    coreTakeoffFacade = { activeTakeoff: jest.fn() };

    TestBed.configureTestingModule({
      declarations: [TakeoffContainerSwitcherComponent],
      providers: [
        { provide: FeatureFlagsApi, useClass: MockFeatureFlagsApi },
        { provide: EstimatesApi, useClass: MockEstimatesApi },
        { provide: DrawingsApi, useClass: MockDrawingsApi },
        { provide: CoreTakeoffFacade, useClass: MockCoreTakeoffFacade },
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    featureFlagsApi = TestBed.inject(FeatureFlagsApi) as unknown as MockFeatureFlagsApi;
    estimatesApi = TestBed.inject(EstimatesApi) as unknown as MockEstimatesApi;
    drawingsApi = TestBed.inject(DrawingsApi) as unknown as MockDrawingsApi;
    coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade) as unknown as MockCoreTakeoffFacade;
    featureFlagsApi.getFlagStatus.mockReturnValue(() => true);
  });

  function initComponent() {
    fixture = TestBed.createComponent(TakeoffContainerSwitcherComponent);
    component = fixture.componentInstance;

    component.containerType = TakeoffContainerType.Favorites;
    component.hasGraphicalTakeoff = false;
    fixture.detectChanges();
  }
  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  it('should emit itemSelected when onSelectItemId is called', () => {
    initComponent();
    const testId = 'test-id-123';
    const emitSpy = jest.spyOn(component.itemSelected, 'emit');

    component.onSelectItemId(testId);

    expect(emitSpy).toHaveBeenCalledWith(testId);
  });

  it('should return the correct enum from takeoffContainerType getter', () => {
    initComponent();
    expect(component.takeoffContainerType).toBe(TakeoffContainerType);
  });

  it('should display Favorites panel when containerType is Favorites', () => {
    initComponent();
    component.containerType = TakeoffContainerType.Favorites;
    fixture.detectChanges();

    const favoritesContainer = fixture.debugElement.query(By.css('#favoritesTakeoffContainer'));
    expect(favoritesContainer).toBeTruthy();
    expect(fixture.debugElement.query(By.css('#hvacTakeoffContainer'))).toBeFalsy();
  });

  it('should pass hasGraphicalTakeoff to takeoff-audit-trail component', () => {
    initComponent();
    component.containerType = TakeoffContainerType.AuditTrail;
    component.hasGraphicalTakeoff = true;
    fixture.detectChanges();

    const auditTrailElement = fixture.debugElement.query(By.css('mep-takeoff-audit-trail'));
    expect(auditTrailElement).toBeTruthy();
    expect(auditTrailElement.componentInstance.hasGraphicalTakeoff).toBe(true);
  });

  describe('isAutoFittingsEnabled', () => {
    beforeEach(() => {
      estimatesApi.selectedEstimate.mockReturnValue({ id: '1' });
      drawingsApi.selectedDrawing.mockReturnValue({ id: '2' });
      coreTakeoffFacade.activeTakeoff.mockReturnValue({ measureType: ItemMeasureType.Length });
      featureFlagsApi.getFlagStatus.mockReturnValue(() => true);
    });

    it('should be true when all conditions are met', () => {
      initComponent();
      expect(component.isAutoFittingsEnabled()).toBe(true);
    });

    it('should be false if feature flag is disabled', () => {
      featureFlagsApi.getFlagStatus.mockReturnValue(() => false);
      initComponent();
      expect(component.isAutoFittingsEnabled()).toBe(false);
    });

    it('should be false if drawing id equals estimate id', () => {
      drawingsApi.selectedDrawing.mockReturnValue({ id: '1' });
      initComponent();
      expect(component.isAutoFittingsEnabled()).toBe(false);
    });

    it('should be false if drawing id is undefined', () => {
      drawingsApi.selectedDrawing.mockReturnValue({ id: undefined });
      initComponent();
      expect(component.isAutoFittingsEnabled()).toBe(false);
    });

    it('should be false if measureType is not Length', () => {
      coreTakeoffFacade.activeTakeoff.mockReturnValue({ measureType: 'Count' });
      initComponent();
      expect(component.isAutoFittingsEnabled()).toBe(false);
    });
  });
});
