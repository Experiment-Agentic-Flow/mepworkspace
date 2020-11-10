import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffAuditTrailNorthAmericaMechanicalComponent } from './takeoff-audit-trail-north-america-mechanical.component';

describe('TakeoffAuditTrailNorthAmericaMechanicalComponent', () => {
  let component: TakeoffAuditTrailNorthAmericaMechanicalComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailNorthAmericaMechanicalComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TakeoffAuditTrailNorthAmericaMechanicalComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailNorthAmericaMechanicalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
