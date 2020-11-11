import { StateService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffAuditTrailComponent } from './takeoff-audit-trail.component';
import { of } from 'rxjs';

describe('TakeoffAuditTrailComponent', () => {
  let component: TakeoffAuditTrailComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailComponent>;
  let estimateTakeoffStateService: StateService;

  estimateTakeoffStateService = <any>{
    isNAMechanicalGrid$: of(),
    isNAElectricalGrid$: of(),
    isUkGrid$: of(),
    isCHGrid$: of()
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

  it('should use the NaMechanical grid', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isNAMechanicalGrid$ = of(true);
    stateService.isNAElectricalGrid$ = of(false);
    stateService.isUkGrid$ = of(false);
    stateService.isCHGrid$ = of(false);

    fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.isNaMechanicalGrid).toEqual(true);
  });

  it('should use the NaElectrical grid', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isNAMechanicalGrid$ = of(false);
    stateService.isNAElectricalGrid$ = of(true);
    stateService.isUkGrid$ = of(false);
    stateService.isCHGrid$ = of(false);

    fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.isNAElectricalGrid).toEqual(true);
  });

  it('should use the Uk grid', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isNAMechanicalGrid$ = of(false);
    stateService.isNAElectricalGrid$ = of(false);
    stateService.isUkGrid$ = of(true);
    stateService.isCHGrid$ = of(false);

    fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.isUKGrid).toEqual(true);
  });

  it('should use the Swiss grid', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isNAMechanicalGrid$ = of(false);
    stateService.isNAElectricalGrid$ = of(false);
    stateService.isUkGrid$ = of(false);
    stateService.isCHGrid$ = of(true);

    fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.isCHGrid).toEqual(true);
  });

  it('should set alive to false when ngOnDestroy() is called', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;

    component.ngOnDestroy();
    fixture.detectChanges();

    expect(component.alive).toBeFalsy();
  });
});
