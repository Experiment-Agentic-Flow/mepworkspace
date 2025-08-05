import { CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AutoFittingsComponent } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import {
  MEPFormTemplateDirective,
  TakeoffLaborComponent,
  TakeoffPanelComponent,
  TakeoffPricingAndLaborComponent,
} from '@hcworkspace/hcui/takeoff/core/feature';
import { CreateCustomItemPanelFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { WbsExtendedSelectionComponent, WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockService, ngMocks } from 'ng-mocks';
import { CreateCustomItemDetailComponent } from '../create-custom-item-detail/create-custom-item-detail.component';
import { CreateCustomItemPanelComponent } from './create-custom-item-panel.component';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

describe('CreateCustomItemPanelComponent', () => {
  const customItemsPanelFacade = MockService(CreateCustomItemPanelFacade, { takeoffCommitted() {} });
  let component: CreateCustomItemPanelComponent;
  let fixture: ComponentFixture<CreateCustomItemPanelComponent>;
  let featureFlagsApi: FeatureFlagsApi;
  let estimatesApi: EstimatesApi;

  beforeEach(() => {
    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });
    estimatesApi = MockService(EstimatesApi, {
      currency: signal('USD'),
    });
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [
        CreateCustomItemPanelComponent,
        MockComponent(TakeoffPanelComponent),
        MockDirective(MEPFormTemplateDirective),
        MockComponent(TakeoffLaborComponent),
        MockComponent(CreateCustomItemDetailComponent),
        MockComponent(AutoFittingsComponent),
        MockComponent(WbsExtendedSelectionComponent),
        MockComponent(TakeoffPricingAndLaborComponent),
        MockComponent(WbsSelectComponent),
      ],
      providers: [
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: EstimatesApi, useValue: estimatesApi },
      ],
    }).compileComponents();

    TestBed.overrideProvider(CreateCustomItemPanelFacade, { useFactory: () => customItemsPanelFacade });
  });

  function initComponent() {
    fixture = TestBed.createComponent(CreateCustomItemPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  it('should set the translated panel title', () => {
    initComponent();
    const panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.title).toEqual('takeoffCustomItemsFeature.customItem.createAndTakeoffTitle');
  });

  it('should set currency symbol value', () => {
    initComponent();
    const expectedCurrency = 'GBP';
    estimatesApi.currency = signal(expectedCurrency);

    component.ngOnInit();

    expect(component.currency()).toBe(expectedCurrency);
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
    it('should make labor and pricing editable pass the takeoff form and set the currency', () => {
      const expectedCurrency = 'USD';
      estimatesApi.currency = signal(expectedCurrency);
      initComponent();
      const expectedForm = new FormGroup({});
      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
      ngMocks.render(mockDirective, mockDirective, expectedForm);

      let pricingAndLaborComponent = fixture.debugElement
        .query(By.directive(TakeoffPricingAndLaborComponent))
        .injector.get(TakeoffPricingAndLaborComponent);

      expect(pricingAndLaborComponent.laborIsEditable).toBe(true);
      expect(pricingAndLaborComponent.pricingIsEditable).toBe(true);
      expect(pricingAndLaborComponent.takeoffForm).toBe(expectedForm);
      expect(pricingAndLaborComponent.currency).toBe('USD');
    });
  });

  describe('WbsComponent', () => {
    describe('TruEst_DEV_ImproveWBS_TakeoffPanel disabled', () => {
      it('should use WbsExtendedSelectionComponent and have the takeoffForm set ', () => {
        initComponent();
        const expectedForm = new FormGroup({});
        const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
        ngMocks.render(mockDirective, mockDirective, expectedForm);

        let wbsComponent = fixture.debugElement
          .query(By.directive(WbsExtendedSelectionComponent))
          .injector.get(WbsExtendedSelectionComponent);

        expect(wbsComponent.form).toBe(expectedForm);
      });
    });
    describe('TruEst_DEV_ImproveWBS_TakeoffPanel enabled', () => {
      it('should use WbsSelectComponent and have title and suggested tags', () => {
        featureFlagsApi.getFlagStatus = () => signal(true);
        initComponent();
        const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
        ngMocks.render(mockDirective, mockDirective, new FormGroup({}));

        let wbsComponent = fixture.debugElement
          .query(By.directive(WbsSelectComponent))
          .injector.get(WbsSelectComponent);

        expect(wbsComponent.isTitleVisible).toBe(true);
        expect(wbsComponent.useSuggestedTags).toBe(true);
      });
    });
  });

  describe('CreateCustomItemDetailComponent', () => {
    it('should have the takeoffForm set', () => {
      initComponent();
      const expectedForm = new FormGroup({});

      const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
      ngMocks.render(mockDirective, mockDirective, expectedForm);

      const createCustomItemDetailComponent = fixture.debugElement
        .query(By.directive(CreateCustomItemDetailComponent))
        .injector.get(CreateCustomItemDetailComponent);

      expect(createCustomItemDetailComponent.takeoffForm).toBe(expectedForm);
    });
  });

  describe('onTakeoffCommitted()', () => {
    it('should call takeoffCommitted()', () => {
      initComponent();

      const mockAnnotationGroups = [{ id: '123', annotations: [] } as AnnotationGroup];

      const facade = TestBed.inject(CreateCustomItemPanelFacade);
      const takeoffCommittedSpy = jest.spyOn(facade, 'takeoffCommitted');
      component.onTakeoffCommitted(mockAnnotationGroups);

      expect(takeoffCommittedSpy).toHaveBeenCalled();
    });
  });
});
