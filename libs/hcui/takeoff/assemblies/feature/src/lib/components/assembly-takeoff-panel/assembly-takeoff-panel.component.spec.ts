import { TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AccordionComponent } from '@hcworkspace/hcui/shared/ui';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { TakeoffAutoFittingsToggleComponent } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import {
  MEPFormTemplateDirective,
  TakeoffPanelComponent,
  TakeoffPricingAndLaborComponent,
} from '@hcworkspace/hcui/takeoff/core/feature';
import { WbsSelectComponent  } from '@hcworkspace/hcui/wbs/feature';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockService, ngMocks } from 'ng-mocks';
import { AssemblyTakeoffDetailComponent } from '../assembly-takeoff-detail/assembly-takeoff-detail.component';
import { AssemblyTakeoffPanelComponent } from './assembly-takeoff-panel.component';
import { signal } from '@angular/core';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

describe('AssemblyTakeoffPanelComponent', () => {
  const assemblyFacade = MockService(AssemblyFacade, { takeoffCommitted: () => {} });
  const estimatesApi = MockService(EstimatesApi, {
    get currency() {
      return signal(null);
    },
  });

  const featureFlagsApi = MockService(FeatureFlagsApi, {
    getFlagStatus: () => signal(false),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        AssemblyTakeoffPanelComponent,
        MockComponent(TakeoffPanelComponent),
        MockComponent(TakeoffAutoFittingsToggleComponent),
        MockDirective(MEPFormTemplateDirective),
        MockComponent(WbsSelectComponent),
        MockComponent(TakeoffPricingAndLaborComponent),
        MockComponent(AssemblyTakeoffDetailComponent),
        MockComponent(AccordionComponent),
      ],
      providers: [
        { provide: AssemblyFacade, useFactory: () => assemblyFacade },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
      ],
    })
      .overrideComponent(AssemblyTakeoffPanelComponent, {
        set: {
          providers: [
            {
              provide: AssemblyFacade,
              useFactory: () => assemblyFacade,
            },
          ],
        },
      })
      .compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set a translated panel title', () => {
    const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
    fixture.detectChanges();

    let panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.title).toEqual('assembliesTakeoffFeature.takeoffPanel.takeoffAssembly');
  });

  it('onTakeoffCommitted should call the facade takeoffCommitted', () => {
    const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
    const component = fixture.componentInstance;
    const assemblyFacade = TestBed.inject(AssemblyFacade);
    jest.spyOn(assemblyFacade, 'takeoffCommitted').mockImplementation();

    component.onTakeoffCommitted();
    expect(assemblyFacade.takeoffCommitted).toHaveBeenCalled();
  });

  it('onTakeoffCommitted should call the facade takeoffCommitted with annotationGroups', () => {
    const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
    const component = fixture.componentInstance;
    const assemblyFacade = TestBed.inject(AssemblyFacade);
    jest.spyOn(assemblyFacade, 'takeoffCommitted').mockImplementation();

    const mockAnnotationGroups = [
      {
        id: '1',
        annotations: [],
        drawingId: 'drawing1',
        estimateId: 'estimate1',
        estimateLineItemId: 'lineItem1',
      },
    ] as AnnotationGroup[];

    component.onTakeoffCommitted(mockAnnotationGroups);
    expect(assemblyFacade.takeoffCommitted).toHaveBeenCalledWith(mockAnnotationGroups);
  });

  describe('onAddAssemblyItemClicked', () => {
    it('should set isAssemblyItemSearchVisible to true', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isAssemblyItemSearchVisible = false;

      component.onAddAssemblyItemClicked();

      expect(component.isAssemblyItemSearchVisible).toEqual(true);
    });
  });

  describe('onAssemblyItemSearchClosed', () => {
    it('should set isAssemblyItemSearchVisible to false', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isAssemblyItemSearchVisible = true;

      component.onAssemblyItemSearchClosed();

      expect(component.isAssemblyItemSearchVisible).toEqual(false);
    });
  });

  describe('WbsComponent', () => {
    it('should use WbsSelectComponent and have title and useSuggestedTags', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
      fixture.detectChanges();

      const expectedForm = new FormGroup({});
      const mockDirective = ngMocks
        .findInstances(MEPFormTemplateDirective)
        .find((x) => x.templateName == 'details');
      ngMocks.render(mockDirective, mockDirective, expectedForm);
      fixture.detectChanges();

      const wbsSelectComponent = ngMocks.find(fixture, WbsSelectComponent).componentInstance;

      expect(wbsSelectComponent).toBeTruthy();
      expect(wbsSelectComponent.isTitleVisible).toBe(true);
      expect(wbsSelectComponent.useSuggestedTags).toBe(true);
    });
  });

  describe('TakeoffPricingAndLaborComponent', () => {
    it('should not show the price and labor quantity and set the currency and the price and labor captions', () => {
      const expectedCurrency = 'USD';
      const estimatesApi = TestBed.inject(EstimatesApi);
      jest.spyOn(estimatesApi, 'currency').mockImplementation(signal(expectedCurrency));
      const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
      fixture.detectChanges();
      const expectedForm = new FormGroup({});

      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
      ngMocks.render(mockDirective, mockDirective, expectedForm);

      let pricingAndLaborComponent = fixture.debugElement
        .query(By.directive(TakeoffPricingAndLaborComponent))
        .injector.get(TakeoffPricingAndLaborComponent);

      expect(pricingAndLaborComponent.currency).toBe('USD');
      expect(pricingAndLaborComponent.showLaborQuantity).toBe(false);
      expect(pricingAndLaborComponent.showPriceQuantity).toBe(false);
      expect(pricingAndLaborComponent.priceColumnCaption).toBe(
        'assembliesTakeoffFeature.takeoffPanel.priceColumnCaption'
      );
      expect(pricingAndLaborComponent.laborColumnCaption).toBe(
        'assembliesTakeoffFeature.takeoffPanel.laborColumnCaption'
      );
    });

    it('should not show the component if is a designation', () => {
      const expectedCurrency = 'USD';
      const estimatesApi = TestBed.inject(EstimatesApi);
      jest.spyOn(estimatesApi, 'currency').mockImplementation(signal(expectedCurrency));
      const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
      fixture.componentInstance.assemblyCategory = AssemblyCategory.Designation;
      fixture.detectChanges();
      const expectedForm = new FormGroup({});

      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
      ngMocks.render(mockDirective, mockDirective, expectedForm);

      let pricingAndLaborComponent = fixture.debugElement.query(By.directive(TakeoffPricingAndLaborComponent));

      expect(pricingAndLaborComponent).toBeFalsy();
    });
  });
});
