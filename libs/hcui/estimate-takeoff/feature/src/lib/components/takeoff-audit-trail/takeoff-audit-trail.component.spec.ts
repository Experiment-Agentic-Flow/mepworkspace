import { using } from 'jasmine-test-cases';
import { DataGridRegion } from '../../../lib/regional-grid-configurations/data-grid-region';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateLineItemService, EstimateTakeoffConfig } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { TakeoffAuditTrailComponent } from './takeoff-audit-trail.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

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
    region$: of()
  };

  const estimateItemServiceStub: EstimateLineItemService = <any>{
    loadItems() {}
  };

  const config: EstimateTakeoffConfig = <any>{
    estimateItemURI: 'http://service/estimateLineItem'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, HttpClientTestingModule],
      declarations: [TakeoffAuditTrailComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useValue: estimateTakeoffStateServiceStub },
        { provide: EstimateTakeoffConfig, useFactory: () => config },
        { provide: EstimateLineItemService, useFactory: () => estimateItemServiceStub }
      ]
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

  using
    .cases(DataGridRegion.NAMechanical, DataGridRegion.NAElectrical, DataGridRegion.Swiss, DataGridRegion.UK)
    .it('should use the grid columns based on region', userRegion => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.region$ = of(userRegion);

      fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.region).toEqual(userRegion);
    });

  it('should set alive to false when ngOnDestroy() is called', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;

    component.ngOnDestroy();
    fixture.detectChanges();

    expect(component.alive).toBeFalsy();
  });

  it('should call loadItems on ngOnInit()', () => {
    const stateService: StateService = TestBed.inject(StateService);

    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('estimateId'));
    spyOnProperty(stateService, 'accessToken$').and.returnValue(of('accessToken'));

    const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const loadItemsSpy = spyOn(estimateLineItemService, 'loadItems');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(loadItemsSpy).toHaveBeenCalled();
  });
});
