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
import { WbsExtendedSelectionComponent } from '@hcworkspace/hcui/wbs/feature';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService, ngMocks } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { AssemblyTakeoffDetailComponent } from '../assembly-takeoff-detail/assembly-takeoff-detail.component';
import { AssemblyTakeoffPanelComponent } from './assembly-takeoff-panel.component';
import { TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { fi } from 'date-fns/locale';

describe('AssemblyTakeoffPanelComponent', () => {
  const assemblyFacade = MockService(AssemblyFacade, { takeoffCommitted: () => {} });
  const takeoffPanelFacade = MockService(TakeoffPanelFacade, {
    isInLinkingMode$: EMPTY,
  })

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
      ],
      declarations: [
        AssemblyTakeoffPanelComponent,
        MockComponent(TakeoffPanelComponent),
        MockComponent(TakeoffAutoFittingsToggleComponent),
        MockDirective(MEPFormTemplateDirective),
        MockComponent(WbsExtendedSelectionComponent),
        MockComponent(TakeoffPricingAndLaborComponent),
        MockComponent(AssemblyTakeoffDetailComponent),
        MockComponent(AccordionComponent),
      ],
      providers: [
        { provide: AssemblyFacade, useFactory: () => assemblyFacade },
        { provide: TakeoffPanelFacade, useFactory: () => takeoffPanelFacade },
        {
          provide: TakeoffAssembliesFeatureStateServiceInterface,
          useFactory: () => MockService(TakeoffAssembliesFeatureStateServiceInterface),
        },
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

  describe('ngOnInit', () => {
    [
      true,
      false
    ].forEach((isInLinkingMode) => {
      it('should set if in linking mode or not', () => {
        let takeoffPanelFacade = TestBed.inject(TakeoffPanelFacade);
        takeoffPanelFacade.isInLinkingMode$ = of(isInLinkingMode);
        const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
        const component = fixture.componentInstance;
        component.inLinkingMode = !isInLinkingMode;
        fixture.detectChanges();
        component.ngOnInit();
        fixture.detectChanges();

        expect(component.inLinkingMode).toEqual(isInLinkingMode);
      });
    })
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
    spyOn(assemblyFacade, 'takeoffCommitted');

    component.onTakeoffCommitted();
    expect(assemblyFacade.takeoffCommitted).toHaveBeenCalled();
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
    it('should have the takeoffForm set', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
      fixture.detectChanges();
      const expectedForm = new FormGroup({});

      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
      ngMocks.render(mockDirective, mockDirective, expectedForm);

      const wbsComponent = fixture.debugElement
        .query(By.directive(WbsExtendedSelectionComponent))
        .injector.get(WbsExtendedSelectionComponent);

      expect(wbsComponent.form).toBe(expectedForm);
    });
  });

  describe('TakeoffPricingAndLaborComponent', () => {
    it('should not show the price and labor quantity and set the currency and the price and labor captions', () => {
      const expectedCurrency = 'USD';
      let stateService = TestBed.inject(TakeoffAssembliesFeatureStateServiceInterface);
      stateService.currency$ = of(expectedCurrency);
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
  });
});
