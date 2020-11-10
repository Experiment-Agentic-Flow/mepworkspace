import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffAuditTrailNorthAmericaElectricalComponent } from './takeoff-audit-trail-north-america-electrical.component';

describe('TakeoffAuditTrailNorthAmericaElectricalComponent', () => {
  let component: TakeoffAuditTrailNorthAmericaElectricalComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailNorthAmericaElectricalComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TakeoffAuditTrailNorthAmericaElectricalComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailNorthAmericaElectricalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
