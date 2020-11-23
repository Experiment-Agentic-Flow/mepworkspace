import { using } from 'jasmine-test-cases';
import { DataGridRegion } from '../../../lib/regional-grid-configurations/data-grid-region';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffAuditTrailComponent } from './takeoff-audit-trail.component';
import { of } from 'rxjs';

describe('TakeoffAuditTrailComponent', () => {
  let component: TakeoffAuditTrailComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailComponent>;
  let estimateTakeoffStateService: StateService;

  estimateTakeoffStateService = <any>{
    region$: of()
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TakeoffAuditTrailComponent],
      providers: [{ provide: StateService, useValue: estimateTakeoffStateService }]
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
});
