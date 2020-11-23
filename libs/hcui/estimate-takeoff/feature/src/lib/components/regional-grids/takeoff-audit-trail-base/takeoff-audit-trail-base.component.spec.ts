import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { of } from 'rxjs';
import { TakeoffAuditTrailBaseComponent } from './takeoff-audit-trail-base.component';

describe('TakeoffAuditTrailBaseComponent', () => {
  let component: TakeoffAuditTrailBaseComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailBaseComponent>;

  const estimatesFacadeStub = <any>{
    get currency$() {
      return of();
    }
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TakeoffAuditTrailBaseComponent],
      providers: [{ provide: EstimatesFacade, useFactory: () => estimatesFacadeStub }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailBaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set alive to false when ngOnDestroy() is called', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailBaseComponent);
    const component = fixture.componentInstance;

    component.ngOnDestroy();
    fixture.detectChanges();

    expect(component.alive).toBeFalsy();
  });
});
