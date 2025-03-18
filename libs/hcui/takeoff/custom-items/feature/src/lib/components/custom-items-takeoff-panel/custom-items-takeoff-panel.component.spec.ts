import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AutoFittingsComponent } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import {
  MEPFormTemplateDirective,
  TakeoffPanelComponent,
  TakeoffPricingAndLaborComponent,
} from '@hcworkspace/hcui/takeoff/core/feature';
import { CustomItemsTakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { WbsExtendedSelectionComponent } from '@hcworkspace/hcui/wbs/feature';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService, ngMocks } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CustomItemsTakeoffDetailComponent } from '../custom-items-takeoff-detail/custom-items-takeoff-detail.component';
import { CustomItemsTakeoffPanelComponent } from './custom-items-takeoff-panel.component';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal } from '@angular/core';

describe('CustomItemsTakeoffPanelComponent', () => {
  let component: CustomItemsTakeoffPanelComponent;
  let fixture: ComponentFixture<CustomItemsTakeoffPanelComponent>;
  let stateServiceStub = MockService(StateService, {
    currencySymbol$: of('USD'),
  });
  const featureFlagsApi = MockService(FeatureFlagsApi, {
    getFlagStatus: () => signal(false),
  });

  beforeEach(async () => {
    const customItemsTakeoffPanelFacade = MockService(CustomItemsTakeoffPanelFacade, { takeoffCommitted() { } });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        CustomItemsTakeoffPanelComponent,
        MockComponent(TakeoffPanelComponent),
        MockComponent(CustomItemsTakeoffDetailComponent),
        MockDirective(MEPFormTemplateDirective),
        MockComponent(AutoFittingsComponent),
        MockComponent(WbsExtendedSelectionComponent),
        MockComponent(TakeoffPricingAndLaborComponent),
      ],
      providers: [
        { provide: StateService, useValue: () => stateServiceStub },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
      ],
    }).compileComponents();

    TestBed.overrideProvider(CustomItemsTakeoffPanelFacade, { useFactory: () => customItemsTakeoffPanelFacade });
  });

  function initComponent() {
    fixture = TestBed.createComponent(CustomItemsTakeoffPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  it('should set the translated panel title', () => {
    initComponent();
    let panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.title).toEqual('coreTakeoffFeature.takeoffPanel.takeoffItem');
  });

  it('should send takeoffForm to detail component', () => {
    initComponent();

    const expectedForm = new FormGroup({});
    const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
    ngMocks.render(mockDirective, mockDirective, expectedForm);

    const detailComponent = fixture.debugElement
      .query(By.directive(CustomItemsTakeoffDetailComponent))
      .injector.get(CustomItemsTakeoffDetailComponent);

    expect(detailComponent).toBeTruthy();
    expect(detailComponent.takeoffForm).toBe(expectedForm);
  });

  it('should set currency value from stateService', (done) => {
    const expectedCurrency = 'USD';
    let stateService = TestBed.inject(StateService);
    stateService.currencySymbol$ = of(expectedCurrency);
    initComponent();

    component.ngOnInit();
    component.currency$.subscribe((currency) => {
      expect(currency).toEqual(expectedCurrency);
      done();
    });
  });

  describe('AutoFittingsComponent', () => {
    it('should be displayed as part of details template when isAutoFittingsEnabled is true', () => {
      initComponent();

      component.isAutoFittingsEnabled = true;

      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
      ngMocks.render(mockDirective, mockDirective, {});

      let autoFittingsComponent = fixture.debugElement
        .query(By.directive(AutoFittingsComponent))
        .injector.get(AutoFittingsComponent);

      expect(autoFittingsComponent).not.toBeNull();
    });

    it('should not be displayed when isAutoFittingsEnabled is false', () => {
      initComponent();

      component.isAutoFittingsEnabled = false;

      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
      ngMocks.render(mockDirective, mockDirective, {});

      let autoFittingsComponent = fixture.debugElement.query(By.directive(AutoFittingsComponent));

      expect(autoFittingsComponent).toBeNull();
    });
  });

  describe('TakeoffPricingAndLaborComponent', () => {
    it('should set the currency', () => {
      const expectedCurrency = 'USD';
      let stateService = TestBed.inject(StateService);
      stateService.currencySymbol$ = of(expectedCurrency);
      initComponent();

      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
      ngMocks.render(mockDirective, mockDirective, {});

      let pricingAndLaborComponent = fixture.debugElement
        .query(By.directive(TakeoffPricingAndLaborComponent))
        .injector.get(TakeoffPricingAndLaborComponent);

      expect(pricingAndLaborComponent.currency).toBe('USD');
    });
  });

  describe('onTakeoffCommitted()', () => {
    it('should call takeoffCommitted()', () => {
      initComponent();

      const facade = TestBed.inject(CustomItemsTakeoffPanelFacade);
      const takeoffCommittedSpy = jest.spyOn(facade, 'takeoffCommitted');
      component.onTakeoffCommitted();

      expect(takeoffCommittedSpy).toHaveBeenCalled();
    });
  });

  describe('WbsComponent', () => {
    it('should have the takeoffForm set', () => {
      initComponent();
      const expectedForm = new FormGroup({});
      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
      ngMocks.render(mockDirective, mockDirective, expectedForm);

      const wbsComponent = fixture.debugElement
        .query(By.directive(WbsExtendedSelectionComponent))
        .injector.get(WbsExtendedSelectionComponent);

      expect(wbsComponent.form).toBe(expectedForm);
    });
  });
});
