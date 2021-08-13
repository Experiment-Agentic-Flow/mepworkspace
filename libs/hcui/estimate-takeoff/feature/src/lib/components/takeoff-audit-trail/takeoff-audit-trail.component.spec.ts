import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateLineItemService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { TakeoffAuditTrailComponent } from './takeoff-audit-trail.component';
import { TakeoffAuditTrailGridComponent } from '../takeoff-audit-trail-grid/takeoff-audit-trail-grid.component';
import { MockComponent } from 'ng-mocks';

describe('TakeoffAuditTrailComponent', () => {
  let component: TakeoffAuditTrailComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailComponent>;

  const estimateTakeoffStateServiceStub: StateService = <any>{
    get currency$() {
      return of();
    },
    get selectedEstimateId$() {
      return of('test');
    },
    get accessToken$() {
      return of('testToken');
    },
  };

  const estimateItemServiceStub: EstimateLineItemService = <any>{
    getDataSourceConfiguration() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [TakeoffAuditTrailComponent, MockComponent(TakeoffAuditTrailGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useValue: estimateTakeoffStateServiceStub },
        { provide: EstimateLineItemService, useFactory: () => estimateItemServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set alive to false when ngOnDestroy() is called', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;

    component.ngOnDestroy();
    fixture.detectChanges();

    expect(component.alive).toBeFalsy();
  });

  it('should call getDataSourceConfiguration on ngOnInit() with specified filterOptions', () => {
    const stateService: StateService = TestBed.inject(StateService);

    const estimateId = '12231-544324';
    const accessToken = '0000545452';
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of(estimateId));
    spyOnProperty(stateService, 'accessToken$').and.returnValue(of(accessToken));

    const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const getDataSourceConfigurationSpy = spyOn(estimateLineItemService, 'getDataSourceConfiguration');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    fixture.detectChanges();

    expect(getDataSourceConfigurationSpy).toHaveBeenCalledTimes(1);

    const expectedRequestOptions = {
      authorizationToken: accessToken,
      filterOptions: {
        estimateId: estimateId,
      },
    };
    expect(getDataSourceConfigurationSpy).toHaveBeenCalledWith(component.auditTrail, expectedRequestOptions);
  });

  describe('onRemoveRow', () => {
    it('should emit removeRow event with the estimateLineitem', () => {        
      const eventMock = <any>{
        id: "123456",
        itemDescription: "Test description"       
      };

      const removeRowSpy = spyOn(component.removeRow, 'emit');
      component.onRemoveRow(eventMock);

      fixture.detectChanges();

      expect(removeRowSpy).toHaveBeenCalledWith(eventMock);
    });
  });
  

});
