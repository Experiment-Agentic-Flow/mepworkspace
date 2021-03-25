import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateLineItemService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { TakeoffAuditTrailComponent } from './takeoff-audit-trail.component';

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
    loadItems() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [TakeoffAuditTrailComponent],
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

  it('should call loadItems on ngOnInit() with specified filterOptions', () => {
    const stateService: StateService = TestBed.inject(StateService);

    const estimateId = '12231-544324';
    const accessToken = '0000545452';
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of(estimateId));
    spyOnProperty(stateService, 'accessToken$').and.returnValue(of(accessToken));

    const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const loadItemsSpy = spyOn(estimateLineItemService, 'loadItems');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    fixture.detectChanges();

    expect(loadItemsSpy).toHaveBeenCalledTimes(1);

    const expectedRequestOptions = {
      filterOptions: {
        estimateId: estimateId,
      },
    };
    expect(loadItemsSpy).toHaveBeenCalledWith(component.auditTrail, accessToken, expectedRequestOptions);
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
