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
    });
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [PricingResultsComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: DistributorPricingFacade, useFactory: () => distributorPricingFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: DistributorPricingService, useFactory: () => distributorPricingService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PricingResultsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('pricingResultsGrid', () => {
    it('should not allow grid editing', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.editing.allowUpdating).toBeFalsy();
    });

    it('should enable remoteOperations', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.remoteOperations).toBeTruthy();
    });

    it('should set pagesize to 100', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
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
});
