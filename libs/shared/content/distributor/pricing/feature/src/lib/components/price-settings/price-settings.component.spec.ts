import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { PriceSettingsComponent } from './price-settings.component';
import { By } from '@angular/platform-browser';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent, MockDirective, MockModule, MockService } from 'ng-mocks';
import { DistributorPricingFacade } from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { StateService } from '../../application-services/state.service';
import { EMPTY, of, Subject } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import { Router, Routes } from '@angular/router';
import { BusyDirective } from '@hcworkspace/utils-common';
import { DxTooltipModule } from 'devextreme-angular';
import { DistributorStatus } from '@hcworkspace/shared/content/distributor/management/model';

class StubComponent {}

describe('PriceSettingsComponent', () => {
  let component: PriceSettingsComponent;
  let fixture: ComponentFixture<PriceSettingsComponent>;

  beforeEach(
    waitForAsync(() => {
      const distributorPricingFacadeStub = MockService(DistributorPricingFacade, {
        isPublishDistributorsSuccess$: EMPTY,
        isPublishDistributorsFailure$: EMPTY,
        publishDistributors: () => {},
      });

      const stateServiceStub = MockService(StateService, {
        myDistributors$: of([]),
        startingBreadcrumb$: of([]),
        loadMyDistributors() {},
        priceResultsRoute: 'pricing-results'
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
        imports: [TranslocoTestingModule, RouterTestingModule.withRoutes(routes), MockModule(DxTooltipModule)],
        declarations: [PriceSettingsComponent, MockComponent(MEPGridComponent), MockDirective(BusyDirective)],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: DistributorPricingFacade, useFactory: () => distributorPricingFacadeStub },
          { provide: StateService, useFactory: () => stateServiceStub },
        ],
      }).compileComponents();
    })
  );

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
    translocoService.translate = jasmine
      .createSpy('translate')
      .and.returnValue('')
      .withArgs('distributorPricing.priceSettingsPage.pickDistributors', undefined, 'en')
      .and.returnValue('translated-title');

    const fixture = TestBed.createComponent(PriceSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const panelTitle = fixture.debugElement.query(By.css('#priceSettingsTitle')).nativeElement as HTMLHeadingElement;

    expect(panelTitle.textContent).toContain('translated-title');
  });

  describe('distributorsGrid', () => {
    it('grid selection should update the selected distributors array', () => {
      spyOn(component, 'onPickDistributors');
      const distributorsMock = <any>[{ distributorId: 'id', name: 'example' }];

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: distributorsMock });

      expect(component.selectedDistributors).toEqual(distributorsMock);
    });

    it('should filter approved distributor connections', () => {
      const stateService = TestBed.inject(StateService);
      stateService.myDistributors$ = of(<any>[
        { distributorId: '1', name: 'example1', status: DistributorStatus.Approved },
        { distributorId: '2', name: 'example2', status: DistributorStatus.Rejected },
        { distributorId: '3', name: 'example3', status: DistributorStatus.Submitted },
        { distributorId: '4', name: 'example4', status: DistributorStatus.Available },
      ]);

      component.ngOnInit();
      fixture.detectChanges();

      expect(component.gridOptions.dataSource).toEqual([
        { distributorId: '1', name: 'example1', status: DistributorStatus.Approved }
      ]);
    });

    describe('configuration', () => {
      it('should not allow grid editing', () => {
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.editing.allowUpdating).toBeFalsy();
      });

      it('should allow multiple selection', () => {
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.selection.mode).toEqual('multiple');
        expect(mepGrid.gridOptions.selection.allowSelectAll).toBeTruthy();
        expect(mepGrid.gridOptions.selection.showCheckBoxesMode).toEqual('always');
      });
    });

    describe('noDataInfographics', () => {
      it('should set a translate no data infographics title', () => {
        const translocoService = TestBed.inject(TranslocoService);
        translocoService.translate = jasmine
          .createSpy('translate')
          .and.returnValue('')
          .withArgs('en.distributorPricing.distributorsGrid.noDataInfographicTitle', undefined, 'en')
          .and.returnValue('translated-title');

        const fixture = TestBed.createComponent(PriceSettingsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.noDataInfoGraphic.title).toEqual('translated-title');
      });

      it('should set a translate no data infographics message', () => {
        const translocoService = TestBed.inject(TranslocoService);
        translocoService.translate = jasmine
          .createSpy('translate')
          .and.returnValue('')
          .withArgs('en.distributorPricing.distributorsGrid.noDataInfographicMessage', undefined, 'en')
          .and.returnValue('translated-message');

        const fixture = TestBed.createComponent(PriceSettingsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.noDataInfoGraphic.message).toEqual('translated-message');
      });

      it('should configure no data infographics to show always', () => {
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.noDataInfoGraphic.showOnlyOnInitialLoad).toBeFalsy();
      });
    });
  });

  describe('getPricesButton', () => {
    it('should have a translated label', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('distributorPricing.priceSettingsPage.getPrices', undefined, 'en')
        .and.returnValue('translated-label');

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
      const selectDistributorsSpy = spyOn(distributorPricingFacade, 'publishDistributors');
      component.selectedDistributors = <any>[{ distributorId: 'id', name: 'example' }];
      fixture.detectChanges();

      const btnGetPrices = fixture.debugElement.query(By.css('#btnGetPrices')).nativeElement as HTMLButtonElement;
      btnGetPrices.click();

      expect(selectDistributorsSpy).toHaveBeenCalledWith(<any>[{ distributorId: 'id', name: 'example' }]);
    });

    it('should show busy when get prices button clicked', () => {
      component.selectedDistributors = <any>[{ distributorId: 'id', name: 'example' }];
      fixture.detectChanges();

      const btnGetPrices = fixture.debugElement.query(By.css('#btnGetPrices')).nativeElement as HTMLButtonElement;
      btnGetPrices.click();
      fixture.detectChanges();

      const mepBusyComponent = fixture.debugElement.query(By.directive(BusyDirective)).injector.get(BusyDirective);
      expect(mepBusyComponent.mepBusy).toBeTruthy();
    });

    it('should navigate to the pricing results when publish distribuors success', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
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
      spyOn(router, 'navigate');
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

      const mepBusyComponent = fixture.debugElement.query(By.directive(BusyDirective)).injector.get(BusyDirective);
      expect(mepBusyComponent.mepBusy).toBeFalsy();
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

      const mepBusyComponent = fixture.debugElement.query(By.directive(BusyDirective)).injector.get(BusyDirective);
      expect(mepBusyComponent.mepBusy).toBeFalsy();
    });
  });

  describe('cancelButton', () => {
    it('should have a translated label', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('distributorPricing.priceSettingsPage.cancel', undefined, 'en')
        .and.returnValue('translated-label');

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
      spyOn(router, 'navigate');

      const fixture = TestBed.createComponent(PriceSettingsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const btnCancel = fixture.debugElement.query(By.css('#btnCancel')).nativeElement as HTMLButtonElement;
      btnCancel.click();

      expect(router.navigate).toHaveBeenCalledWith(['/summary']);
    });
  });
});
