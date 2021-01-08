import { using } from 'jasmine-test-cases';
import { DataGridRegion } from '../../../lib/regional-grid-configurations/data-grid-region';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateTakeoffConfig } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { TakeoffAuditTrailComponent } from './takeoff-audit-trail.component';
import CustomStore from 'devextreme/data/custom_store';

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

  const config: EstimateTakeoffConfig = <any>{
    estimateItemURI: 'http://service/estimateLineItem'
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [TakeoffAuditTrailComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useValue: estimateTakeoffStateServiceStub },
        { provide: EstimateTakeoffConfig, useFactory: () => config }
      ]
    }).compileComponents();
  }));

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

  it('should use selectedEstimateId to create the custom store for the audit trail datagrid', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('selectedEstimateId'));

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.auditTrail).toBeDefined();
    expect(component.auditTrail.key()).toEqual('id');
  });

  it('should set the accessToken and content type on the onBeforeSend method', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const options = { headers: {} };
    const result = component.onBeforeSend('', options, 'testToken');

    expect(result.headers['Authorization']).toEqual('testToken');
  });

  it('should set the loadUrl on the onBeforeSend method', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    let loadResult;

    component.auditTrail.store = <any>new CustomStore({
      loadMode: 'raw',
      load: function() {
        return [
          { g: 'g5', v: 'v5' },
          { g: 'g4', v: 'v4' },
          { g: 'g3', v: 'v3' },
          { g: 'g2', v: 'v2' },
          { g: 'g1', v: 'v1' }
        ];
      }
    })
      .load({
        group: 'g',
        sort: 'v',
        filter: ['v', '<>', 'v3'],
        skip: 1,
        take: 2
      })
      .then(a => {
        loadResult = a;
      });

    expect(loadResult).toEqual([
      {
        key: 'g2',
        items: [{ g: 'g2', v: 'v2' }]
      },
      {
        key: 'g4',
        items: [{ g: 'g4', v: 'v4' }]
      }
    ]);

    const options = { headers: {} };

    const result = component.onBeforeSend('', options, 'testToken');

    expect(result.headers['Authorization']).toEqual('testToken');
  });

  it('onRowRemoved() should call refresh()', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.auditTrail = <any>{ reload() {} };
    const refreshSpy = spyOn(component.auditTrail, 'reload').and.callFake(() => Promise.resolve());

    // Act
    component.onRowRemoved();

    // Assert
    expect(refreshSpy).toHaveBeenCalled();
  });
});
