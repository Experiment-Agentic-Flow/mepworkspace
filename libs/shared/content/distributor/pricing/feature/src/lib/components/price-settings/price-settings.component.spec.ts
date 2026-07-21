import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { By } from '@angular/platform-browser';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { DistributorsSelectComponent } from '@hcworkspace/shared/content/distributor/management/feature';
import { DistributorPricingFacade } from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { ToggleButtonComponent } from '@hcworkspace/shared/user-interface/toggle-button';
import { DxTemplateDirective, DxTooltipComponent } from 'devextreme-angular';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { PriceSettingsComponent } from './price-settings.component';

class StubComponent {}

describe('PriceSettingsComponent', () => {
  let component: PriceSettingsComponent;
  let fixture: ComponentFixture<PriceSettingsComponent>;

  beforeEach(waitForAsync(() => {
    jest.clearAllMocks();
    const distributorPricingFacadeStub = MockService(DistributorPricingFacade, {
      isPublishDistributorsSuccess$: EMPTY,
      isPublishDistributorsFailure$: EMPTY,
      publishDistributors: () => {},
    });

    const stateServiceStub = MockService(StateService, {
      startingBreadcrumb$: of([]),
      priceResultsRoute: 'pricing-results',
    });

    const routes: Routes = [
      {
        path: '',
        component: PriceSettingsComponent,
        children: [
          { path: '', component: StubComponent },
          { path: 'pricing-results', component: StubComponent },
        ],
      },
    ];

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        RouterTestingModule.withRoutes(routes),
      ],
      declarations: [
        PriceSettingsComponent,
        MockComponent(DistributorsSelectComponent),
        MockDirective(SpinnerDirective),
        MockComponent(ToggleButtonComponent),
        MockComponent(DxTooltipComponent),
        MockDirective(DxTemplateDirective),
      ],
      providers: [
        { provide: DistributorPricingFacade, useFactory: () => distributorPricingFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PriceSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have a translated title', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jest
      .fn()
      .mockName('translate')
      .mockImplementation((key, params, lang) => {
        if (key === 'distributorPricing.priceSettingsPage.pickDistributors' && params === undefined && lang === 'en') {
          return 'translated-title';
        }
        return '';
      });

    const fixture = TestBed.createComponent(PriceSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const panelTitle = fixture.debugElement.query(By.css('#priceSettingsTitle')).nativeElement as HTMLHeadingElement;

    expect(panelTitle.textContent).toContain('translated-title');
  });

  it('should have a translated alternates title', () => {
    const translocoService = TestBed.inject(TranslocoService);

    translocoService.translate = jest
      .fn()
      .mockName('translate')
      .mockImplementation((key, params, lang) => {
        if (key === 'distributorPricing.priceSettingsPage.alternates' && params === undefined && lang === 'en') {
          return 'translated-title';
        }
        return '';
      });

    const fixture = TestBed.createComponent(PriceSettingsComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();

    const alternatesTitle = fixture.debugElement.query(By.css('#alternatesTitle')).nativeElement as HTMLHeadingElement;
    const alternatesContainer = fixture.debugElement.query(By.css('#alternatesContainer'))
      .nativeElement as HTMLHeadingElement;

    expect(alternatesContainer).toBeTruthy();
    expect(alternatesTitle.textContent).toContain('translated-title');
  });

  it('should have alternates container and toggle button on', () => {
    const fixture = TestBed.createComponent(PriceSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const alternatesContainer = fixture.debugElement.query(By.css('#alternatesContainer'))
      .nativeElement as HTMLHeadingElement;

    expect(alternatesContainer).toBeTruthy();
    expect(component.isAlternatesEnable).toBeTruthy();
  });

  describe('onSwitchValueClick', () => {
    it(`should call the method onSwitchValueClick`, () => {
      const fixture = TestBed.createComponent(PriceSettingsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const event = { value: true };
      const resultSpy = jest.spyOn(component, 'onSwitchValueClick');
      component.onSwitchValueClick(event);
      expect(resultSpy).toHaveBeenCalled();
    });
  });

  it('onDistributorsSelectionChanged should assign selected distributors for pricing', () => {
    const distributors = <any>[
      { distributorId: '1', distributorName: 'abc' },
      { distributorId: '2', distributorName: 'def' },
    ];

    component.onDistributorsSelectionChanged(distributors);
    fixture.detectChanges();

    expect(component.selectedDistributors).toEqual(distributors);
  });

  describe('getPricesButton', () => {
    it('should have a translated label', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jest
        .fn()
        .mockName('translate')
        .mockImplementation((key, params, lang) => {
          if (key === 'distributorPricing.priceSettingsPage.getPrices' && params === undefined && lang === 'en') {
            return 'translated-label';
          }
          return '';
        });

      const fixture = TestBed.createComponent(PriceSettingsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const btnGetPrices = fixture.debugElement.query(By.css('#btnGetPrices')).nativeElement as HTMLButtonElement;

      expect(btnGetPrices.textContent).toContain('translated-label');
    });

    it('should be disabled if there are no distributors selected', () => {
      const fixture = TestBed.createComponent(PriceSettingsComponent);
      component = fixture.componentInstance;
      component.selectedDistributors = <any>[];
      fixture.detectChanges();

      const btnGetPrices = fixture.debugElement.query(By.css('#btnGetPrices')).nativeElement as HTMLButtonElement;
      expect(btnGetPrices.classList).toContain('btn-disabled');
    });

    it('should be enabled if there are distributors selected', () => {
      const fixture = TestBed.createComponent(PriceSettingsComponent);
      component = fixture.componentInstance;
      component.selectedDistributors = <any>[{ id: 1 }, { id: 2 }];
      fixture.detectChanges();

      const btnGetPrices = fixture.debugElement.query(By.css('#btnGetPrices')).nativeElement as HTMLButtonElement;
      expect(btnGetPrices.classList).not.toContain('btn-disabled');
    });

    it('should publish distributor when get prices button clicked', () => {
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      const selectDistributorsSpy = jest.spyOn(distributorPricingFacade, 'publishDistributors');
      component.selectedDistributors = <any>[{ distributorId: 'id', name: 'example' }];
      fixture.detectChanges();

      const btnGetPrices = fixture.debugElement.query(By.css('#btnGetPrices')).nativeElement as HTMLButtonElement;
      btnGetPrices.click();

      expect(selectDistributorsSpy).toHaveBeenCalledWith(<any>[{ distributorId: 'id', name: 'example' }], true);
    });

    it('should publish distributor with accepting alternates when get prices button clicked', () => {
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      const selectDistributorsSpy = jest.spyOn(distributorPricingFacade, 'publishDistributors');
      const fixture = TestBed.createComponent(PriceSettingsComponent);
      component = fixture.componentInstance;
      component.selectedDistributors = <any>[{ distributorId: 'id', name: 'example' }];
      fixture.detectChanges();

      const btnGetPrices = fixture.debugElement.query(By.css('#btnGetPrices')).nativeElement as HTMLButtonElement;
      btnGetPrices.click();

      expect(selectDistributorsSpy).toHaveBeenCalledWith(<any>[{ distributorId: 'id', name: 'example' }], true);
    });

    it('should show busy when get prices button clicked', () => {
      component.selectedDistributors = <any>[{ distributorId: 'id', name: 'example' }];
      fixture.detectChanges();

      const btnGetPrices = fixture.debugElement.query(By.css('#btnGetPrices')).nativeElement as HTMLButtonElement;
      btnGetPrices.click();
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(spinner.mepSpinner).toBeTruthy();
    });

    it('should navigate to the pricing results when publish distribuors success', () => {
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'navigate');
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      distributorPricingFacade.isPublishDistributorsSuccess$ = of(<any>{});
      component.selectedDistributors = <any>[{ distributorId: 'id', name: 'example' }];
      fixture.detectChanges();

      const btnGetPrices = fixture.debugElement.query(By.css('#btnGetPrices')).nativeElement as HTMLButtonElement;
      btnGetPrices.click();

      expect(router.navigate).toHaveBeenCalledWith(['pricing-results']);
    });

    it('should not show busy spinner when publish distributors success', () => {
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'navigate');
      const publishDistributorsSuccessSubject = new Subject<any>();
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      distributorPricingFacade.isPublishDistributorsSuccess$ = publishDistributorsSuccessSubject.asObservable();
      component.selectedDistributors = <any>[{ distributorId: 'id', name: 'example' }];
      fixture.detectChanges();
      const btnGetPrices = fixture.debugElement.query(By.css('#btnGetPrices')).nativeElement as HTMLButtonElement;
      btnGetPrices.click();
      fixture.detectChanges();

      publishDistributorsSuccessSubject.next({});
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(spinner.mepSpinner).toBeFalsy();
    });

    it('should not show busy spinner when publish distributors failure', () => {
      const publishDistributorsFailueSubject = new Subject<any>();
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      distributorPricingFacade.isPublishDistributorsFailure$ = publishDistributorsFailueSubject.asObservable();
      component.selectedDistributors = <any>[{ distributorId: 'id', name: 'example' }];
      fixture.detectChanges();
      const btnGetPrices = fixture.debugElement.query(By.css('#btnGetPrices')).nativeElement as HTMLButtonElement;
      btnGetPrices.click();
      fixture.detectChanges();

      publishDistributorsFailueSubject.next({});
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(spinner.mepSpinner).toBeFalsy();
    });
  });

  describe('cancelButton', () => {
    it('should have a translated label', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jest
        .fn()
        .mockName('translate')
        .mockImplementation((key, params, lang) => {
          if (key === 'distributorPricing.priceSettingsPage.cancel' && params === undefined && lang === 'en') {
            return 'translated-label';
          }
          return '';
        });

      const fixture = TestBed.createComponent(PriceSettingsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const btnCancel = fixture.debugElement.query(By.css('#btnCancel')).nativeElement as HTMLButtonElement;

      expect(btnCancel.textContent).toContain('translated-label');
    });

    it('click should navigate to consumer route', () => {
      const stateService = TestBed.inject(StateService);
      stateService.startingBreadcrumb$ = of([
        { name: 'estimate-name', path: '/summary' },
        { name: 'Summary', path: '/summary' },
      ]);
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'navigate');

      const fixture = TestBed.createComponent(PriceSettingsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const btnCancel = fixture.debugElement.query(By.css('#btnCancel')).nativeElement as HTMLButtonElement;
      btnCancel.click();

      expect(router.navigate).toHaveBeenCalledWith(['/summary']);
    });
  });
});
