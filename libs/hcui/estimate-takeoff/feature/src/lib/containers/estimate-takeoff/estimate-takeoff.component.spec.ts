import { HttpClientTestingModule } from '@angular/common/http/testing';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { UiCommonTestDoublesModule } from '@hcworkspace/ui-common';
import { EstimateTakeoffComponent } from './estimate-takeoff.component';
import { RouterTestingModule } from '@angular/router/testing';
import { HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

describe('EstimateTakeoffComponent', () => {
  const estimateTakeoffStateServiceStub: StateService = <any>{
    get currency$() {
      return of();
    },
    get selectedEstimateId$() {
      return of();
    },
    get accessToken$() {
      return of('testToken');
    },
    region$: of(),
    get isEUContent$() {
      return of();
    },
    get companyIndustry$() {
      return of();
    },
    get isSwissRegion$() {
      return of();
    }
  };

  let component: EstimateTakeoffComponent;
  let fixture: ComponentFixture<EstimateTakeoffComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [UiCommonTestDoublesModule, RouterTestingModule, HcuiEstimateTakeoffUiModule, HttpClientTestingModule],
      declarations: [EstimateTakeoffComponent],
      providers: [{ provide: StateService, useValue: estimateTakeoffStateServiceStub }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('custom item side panel', () => {
    it('should set activeSliderPanel to addCustomItem on onTakeOffToolbarCustomItem call', () => {
      component.activeSliderPanel = null;

      component.onTakeoffToolbarCustomItem();

      expect(component.activeSliderPanel).toBe('addCustomItem');
      expect(component.isCustomItemPanelOpen).toBeTruthy();
    });

    it('should set isCustomItemPanelOpen to false on second onTakeOffToolbarCustomItem call', () => {
      component.activeSliderPanel = null;

      component.onTakeoffToolbarCustomItem();
      fixture.detectChanges();
      component.onTakeoffToolbarCustomItem();

      expect(component.activeSliderPanel).toBeNull();
      expect(component.isCustomItemPanelOpen).toBeFalsy();
    });

    it('should set isCustomItemPanelOpen to false on closeActiveSliderPanel call', () => {
      component.isCustomItemPanelOpen = true;

      component.closeActiveSliderPanel();

      expect(component.isCustomItemPanelOpen).toBeFalsy();
    });

    it('should set isCustomItemPanelOpen to false on onTakeoffToolbarSearch call', () => {
      component.isCustomItemPanelOpen = true;

      component.onTakeoffToolbarSearch();

      expect(component.isCustomItemPanelOpen).toBeFalsy();
    });

    it('should set isCustomItemPanelOpen to false on onTakeoffToolbarAuditTrail call', () => {
      component.isCustomItemPanelOpen = true;

      component.onTakeoffToolbarAuditTrail();

      expect(component.isCustomItemPanelOpen).toBeFalsy();
    });
  });
});
