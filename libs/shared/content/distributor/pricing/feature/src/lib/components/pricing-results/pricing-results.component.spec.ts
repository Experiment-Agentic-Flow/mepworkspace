import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  DistributorPricingFacade,
  DistributorPricingService,
} from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { of, EMPTY } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { PricingStatusComponent } from '../pricing-status/pricing-status.component';
import { PricingResultsComponent } from './pricing-results.component';

describe('PriceResultsComponent', () => {
  let component: PricingResultsComponent;
  let fixture: ComponentFixture<PricingResultsComponent>;

  beforeEach(async () => {
    const distributorPricingFacadeStub = MockService(DistributorPricingFacade, {
      selectedDistributors$: of([]),
      correlationId$: of(undefined),
    });
    const stateServiceStub = MockService(StateService, {
      sessionToken$: EMPTY,
    });
    const distributorPricingService = MockService(DistributorPricingService, {
      getPricingResultsDataSource: () => <any>{},
      acceptDistributorPrice: (id: string, distributorId: string) => <any>{},
      clearAcceptedDistributorPrice: (id: string) => <any>{},
    });
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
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
      component.selectedDistributors = [{ distributorId: '6789' } as any];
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
      component.isPriceSelectionInProgress = true;
      component.onCellClicked({
        rowType: 'data',
        key: '12345',
        column: { dataField: '6789' } as any,
        data: { distributors: [{ distributorId: '6789', isSelected: false, isPriceExists: false }] },
      } as any);

      expect(distributorPricingService.acceptDistributorPrice).not.toHaveBeenCalled();
    });

    it('Should not set selected distributor price if we click if it is not a data row', () => {
      component.isPriceSelectionInProgress = true;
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

    it('Should not set selected distributor price if another update is in progress', () => {
      component.isPriceSelectionInProgress = true;
      component.onCellClicked({
        rowType: 'data',
        key: '12345',
        column: { dataField: '6789' } as any,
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
  });
});
