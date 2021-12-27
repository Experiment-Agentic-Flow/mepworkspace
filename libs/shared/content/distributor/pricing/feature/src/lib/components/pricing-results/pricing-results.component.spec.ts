import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import {
  applyPricingSelectionsSuccess,
  DistributorPricingFacade,
  DistributorPricingService,
} from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { of, EMPTY, BehaviorSubject, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { PricingStatusComponent } from '../pricing-status/pricing-status.component';
import { PricingResultsComponent } from './pricing-results.component';

class StubComponent {}

describe('PriceResultsComponent', () => {
  let component: PricingResultsComponent;
  let fixture: ComponentFixture<PricingResultsComponent>;

  beforeEach(async () => {
    const distributorPricingFacadeStub = MockService(DistributorPricingFacade, {
      selectedDistributors$: of([]),
      correlationId$: of(undefined)
    });
    const stateServiceStub = MockService(StateService, {
      sessionToken$: EMPTY,
      startingBreadcrumb$: of([]),
    });
    const distributorPricingService = MockService(DistributorPricingService, {
      getPricingResultsDataSource: () => <any>{},
      acceptDistributorPrice: (id: string, distributorId: string) => <any>{},
      clearAcceptedDistributorPrice: (id: string) => <any>{},
      applyPricingSelections: (id: string) => <any>{},
    });

    const routes: Routes = [
      {
        path: '',
        component: StubComponent,
      },
    ];

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        RouterTestingModule.withRoutes(routes),
        DxTemplateModule,
        DxTooltipModule,
      ],
      declarations: [PricingResultsComponent, MockComponent(MEPGridComponent), MockComponent(PricingStatusComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: DistributorPricingFacade, useFactory: () => distributorPricingFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: DistributorPricingService, useFactory: () => distributorPricingService },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(PricingResultsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('pricingResultsGrid', () => {
    let mepGrid: MEPGridComponent;
    beforeEach(() => {
      fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
    });

    it('should not allow grid editing', () => {
      expect(mepGrid.gridOptions.editing.allowUpdating).toBeFalsy();
    });

    it('should enable remoteOperations', () => {
      expect(mepGrid.gridOptions.remoteOperations).toBeTruthy();
    });

    it('should set pagesize to 100', () => {
      expect(mepGrid.gridOptions.paging.pageSize).toEqual(100);
    });

    it('should use correlation id to get datasource configured', () => {
      const stateService = TestBed.inject(StateService);
      stateService.sessionToken$ = of(<any>{ accessToken: 'access-token' });
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      distributorPricingFacade.correlationId$ = of('correlation-Id');

      const distributorPricingService = TestBed.inject(DistributorPricingService);
      spyOn(distributorPricingService, 'getPricingResultsDataSource')
        .withArgs({ correlationId: 'correlation-Id', authorizationToken: 'access-token' })
        .and.returnValue(['item 1', 'item 2'] as any);

      const fixture = TestBed.createComponent(PricingResultsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.dataSource).toEqual(['item 1', 'item 2']);
    });
  });

  describe('Pricing Status Component', () => {
    let pricingStatusComponent: PricingStatusComponent;
    beforeEach(() => {
      fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            refresh() {},
          },
        },
      };
      pricingStatusComponent = fixture.debugElement
        .query(By.directive(PricingStatusComponent))
        .injector.get(PricingStatusComponent);
    });

    it('should should set method name to stop loader', () => {
      expect(pricingStatusComponent.methodName).toEqual('DistributorPricesReceived');
    });

    it('should not show loader if close loader emitted', () => {
      pricingStatusComponent.close.emit(false);
      fixture.detectChanges();

      const statusComponent = fixture.debugElement.query(By.directive(PricingStatusComponent));
      expect(statusComponent).toBeNull();
    });

    it('should refresh grid when loader is stopped', () => {
      spyOn(component.mepGrid.dxGrid.instance, 'refresh');

      pricingStatusComponent.close.emit(true);
      fixture.detectChanges();

      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
    });
  });

  describe('onCellClicked', () => {
    let distributorPricingService: DistributorPricingService;
    beforeEach(() => {
      fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            refresh() {},
          },
        },
      };
      distributorPricingService = TestBed.inject(DistributorPricingService);
      spyOn(distributorPricingService, 'acceptDistributorPrice')
        .withArgs('12345', '6789')
        .and.returnValue(of(<any>{}));

      spyOn(distributorPricingService, 'clearAcceptedDistributorPrice')
        .withArgs('12345')
        .and.returnValue(of(<any>{}));

      spyOn(component.mepGrid.dxGrid.instance, 'refresh');
    });

    it('Should set selected distributor price as accepted price and refresh the grid', () => {
      component.onCellClicked({
        rowType: 'data',
        key: '12345',
        column: { dataField: '6789' } as any,
        data: { distributors: [{ distributorId: '6789', isSelected: false, isPriceExists: true }] },
      } as any);

      expect(distributorPricingService.acceptDistributorPrice).toHaveBeenCalledWith('12345', '6789');
      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
    });

    it('Should not set selected distributor price if price not exists', () => {
      component.onCellClicked({
        rowType: 'data',
        key: '12345',
        column: { dataField: '6789' } as any,
        data: { distributors: [{ distributorId: '6789', isSelected: false, isPriceExists: false }] },
      } as any);

      expect(distributorPricingService.acceptDistributorPrice).not.toHaveBeenCalled();
    });

    it('Should not set selected distributor price if we clicked on a non data row', () => {
      component.onCellClicked({
        rowType: 'heading',
        key: '12345',
        column: { dataField: '6789' } as any,
        data: { distributors: [{ distributorId: '6789', isSelected: false, isPriceExists: true }] },
      } as any);

      expect(distributorPricingService.acceptDistributorPrice).not.toHaveBeenCalled();
    });

    it('Should not set selected distributor price if it is not a distributor price column', () => {
      component.onCellClicked({
        rowType: 'data',
        key: '12345',
        column: { dataField: 'acceptedprice' } as any,
        data: { distributors: [{ distributorId: '6789', isSelected: false, isPriceExists: true }] },
      } as any);

      expect(distributorPricingService.acceptDistributorPrice).not.toHaveBeenCalled();
    });

    it('Should clear selected distributor price and refresh the grid if the distributor was already selected ', () => {
      component.onCellClicked({
        rowType: 'data',
        key: '12345',
        column: { dataField: '6789' } as any,
        data: { distributors: [{ distributorId: '6789', isSelected: true, isPriceExists: true }] },
      } as any);

      expect(distributorPricingService.clearAcceptedDistributorPrice).toHaveBeenCalledWith('12345');
      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
    });

    it('Should not increase the selected price count if there is already a distributor selected for that row', () => {
      let result;
      component.priceSelectedCount$.subscribe((c) => {
        result = c;
      });

      component.onCellClicked({
        rowType: 'data',
        key: '12345',
        column: { dataField: '6789' } as any,
        data: {
          distributors: [
            { distributorId: '6789', isSelected: false, isPriceExists: true },
            { distributorId: '213', isSelected: true, isPriceExists: true },
          ],
        },
      } as any);

      expect(result).toEqual(0);
    });
  });

  describe('applySelectionsButton', () => {
    it('should have a translated label', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('distributorPricing.priceResultsPage.applySelections', undefined, 'en')
        .and.returnValue('translated-label');

      const fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const btnApplySelections = fixture.debugElement.query(By.css('#btnApplySelections'))
        .nativeElement as HTMLButtonElement;

      expect(btnApplySelections.textContent).toContain('translated-label');
    });

    it('should be disabled if there are no prices selected', () => {
      const fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      component.priceSelectedCount$ = new BehaviorSubject(0);
      fixture.detectChanges();

      const btnApplySelections = fixture.debugElement.query(By.css('#btnApplySelections'))
        .nativeElement as HTMLButtonElement;
      expect(btnApplySelections.disabled).toBe(true);
    });

    it('should be enabled if there prices are selected', () => {
      const fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      component.priceSelectedCount$ = new BehaviorSubject(0);
      component.priceSelectedCount$.next(1);
      fixture.detectChanges();

      const btnApplySelections = fixture.debugElement.query(By.css('#btnApplySelections'))
        .nativeElement as HTMLButtonElement;
      expect(btnApplySelections.disabled).toBe(false);
    });

    it('should navigate to the summary page on apply selections success', () => {
      const stateService = TestBed.inject(StateService);
      stateService.startingBreadcrumb$ = of([{ name: 'summary', path: '/summary' }]);

      const fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      component.priceSelectedCount$ = new BehaviorSubject<number>(1);
      const router = TestBed.inject(Router);

      spyOn(router, 'navigate');
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      const applyPricingSelectionsSuccessSubject = new Subject<any>();
      distributorPricingFacade.isApplyPricingSelectionsSuccess$ = applyPricingSelectionsSuccessSubject.asObservable();
      fixture.detectChanges();

      const btnApplySelections = fixture.debugElement.query(By.css('#btnApplySelections'))
        .nativeElement as HTMLButtonElement;
      btnApplySelections.click();
      fixture.detectChanges();

      applyPricingSelectionsSuccessSubject.next({});
      fixture.detectChanges();

      expect(router.navigate).toHaveBeenCalledWith(['/summary']);
    });
  });

  describe('selectLowestPriceButton', () => {
    it('should have a translated label', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('distributorPricing.priceResultsPage.selectLowestPrice', undefined, 'en')
        .and.returnValue('translated-label');

      const fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const btnSelectLowestPrice = fixture.debugElement.query(By.css('#select-lowest-price-button'))
        .nativeElement as HTMLButtonElement;

      expect(btnSelectLowestPrice.textContent).toContain('translated-label');
    });

    it('should not select lowest price when no result is selected', () => {
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      const selectLowestPriceSpy = spyOn(distributorPricingFacade, 'selectLowestPrice');
      const fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      component.priceSelectedCount$ = new BehaviorSubject(0);
      fixture.detectChanges();

      component.onSelectLowestPrice();

      expect(selectLowestPriceSpy).not.toHaveBeenCalled();
    });

    it('should refresh the grid when select lowest price is successfully processed', () => {
      const fixture = TestBed.createComponent(PricingResultsComponent);
      component = fixture.componentInstance;
      component.priceSelectedCount$ = new BehaviorSubject<number>(1);
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      const selectLowestPriceSpy = spyOn(distributorPricingFacade, 'selectLowestPrice');
      const selectLowestPriceSuccessSubject = new Subject<any>();
      distributorPricingFacade.isSelectLowestPriceSuccess$ = selectLowestPriceSuccessSubject.asObservable();
      fixture.detectChanges();

      const btnSelectLowestPrice = fixture.debugElement.query(By.css('#select-lowest-price-button'))
        .nativeElement as HTMLButtonElement;
      btnSelectLowestPrice.click();
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            refresh() {},
          },
        },
      };
      const gridRefreshSpy = spyOn(component.mepGrid.dxGrid.instance, 'refresh');
      fixture.detectChanges();
      selectLowestPriceSuccessSubject.next({});
      fixture.detectChanges();

      expect(selectLowestPriceSpy).toHaveBeenCalled();
      expect(gridRefreshSpy).toHaveBeenCalled();
    });
  });
});
