import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TakeoffAutoFittingsToggleComponent } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import {
  TakeoffPanelComponent,
  MEPFormTemplateDirective,
  TakeoffPricingAndLaborComponent,
} from '@hcworkspace/hcui/takeoff/core/feature';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent, MockDirective, MockService, ngMocks } from 'ng-mocks';
import { FormGroup } from '@angular/forms';
import { WbsExtendedSelectionComponent } from '@hcworkspace/hcui/wbs/feature';
import { of } from 'rxjs';
import { AccordionComponent } from '@hcworkspace/hcui/shared/ui';
import { TakeoffAssembliesFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { AssemblyTakeoffDetailComponent } from 'libs/hcui/takeoff/assemblies/feature/src/lib/components/assembly-takeoff-detail/assembly-takeoff-detail.component';
import { EditAssemblyPanelComponent } from './edit-assembly-panel.component';
import { AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';

describe('EditAssemblyPanelComponent', () => {
  const assemblyTakeoffFacade = MockService(AssemblyTakeoffFacade, { takeoffAssembly: () => {} });

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, StoreModule.forRoot({})],
      declarations: [
        EditAssemblyPanelComponent,
        MockComponent(TakeoffPanelComponent),
        MockComponent(TakeoffAutoFittingsToggleComponent),
        MockDirective(MEPFormTemplateDirective),
        MockComponent(WbsExtendedSelectionComponent),
        MockComponent(TakeoffPricingAndLaborComponent),
        MockComponent(AssemblyTakeoffDetailComponent),
        MockComponent(AccordionComponent),
      ],
      providers: [
        Store,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: TakeoffAssembliesFeatureStateServiceInterface,
          useFactory: () => MockService(TakeoffAssembliesFeatureStateServiceInterface),
        },
      ],
    }).compileComponents();
    TestBed.overrideProvider(AssemblyTakeoffFacade, { useFactory: () => assemblyTakeoffFacade });
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set a translated panel title', () => {
    const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
    fixture.detectChanges();

    let panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.title).toEqual('en.assembliesTakeoffFeature.editAssemblyPanel.editAssembly');
  });

  //TODO: future work
  // it('onSaveChanges should call AssemblyTakeoffFacade.saveChanges', () => {
  //   const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
  //   const component = fixture.componentInstance;
  //   const assemblyFacade = TestBed.inject(AssemblyTakeoffFacade);
  //   spyOn(assemblyFacade, 'saveChanges');

  //   component.onSaveChanges();
  //   expect(assemblyFacade.saveChanges).toHaveBeenCalled();
  // });

  //TEMP: we can remove once actual implementation is done
  it('should call method when commit button called', () => {
    const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
    const component = fixture.componentInstance;
    spyOn(console, 'log');

    const panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    panel.committed.emit();

    expect(console.log).toHaveBeenCalledWith('Not Implemented Yet');
  });

  describe('onAddAssemblyItemClicked', () => {
    it('should set isAssemblyItemSearchVisible to true', () => {
      const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
      const component = fixture.componentInstance;
      component.isAssemblyItemSearchVisible = false;

      component.onAddAssemblyItemClicked();

      expect(component.isAssemblyItemSearchVisible).toEqual(true);
    });
  });

  describe('onAssemblyItemSearchClosed', () => {
    it('should set isAssemblyItemSearchVisible to false', () => {
      const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
      const component = fixture.componentInstance;
      component.isAssemblyItemSearchVisible = true;

      component.onAssemblyItemSearchClosed();

      expect(component.isAssemblyItemSearchVisible).toEqual(false);
    });
  });

  describe('WbsComponent', () => {
    it('should have the takeoffForm set', () => {
      const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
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
      const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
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
        'en.assembliesTakeoffFeature.takeoffPanel.priceColumnCaption'
      );
      expect(pricingAndLaborComponent.laborColumnCaption).toBe(
        'en.assembliesTakeoffFeature.takeoffPanel.laborColumnCaption'
      );
    });
  });

  describe('TakeoffPricingAndLaborComponent', () => {
    it('should not show the price and labor quantity and set the currency and the price and labor captions', () => {
      const expectedCurrency = 'USD';
      let stateService = TestBed.inject(TakeoffAssembliesFeatureStateServiceInterface);
      stateService.currency$ = of(expectedCurrency);
      const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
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
        'en.assembliesTakeoffFeature.takeoffPanel.priceColumnCaption'
      );
      expect(pricingAndLaborComponent.laborColumnCaption).toBe(
        'en.assembliesTakeoffFeature.takeoffPanel.laborColumnCaption'
      );
    });
  });
});
