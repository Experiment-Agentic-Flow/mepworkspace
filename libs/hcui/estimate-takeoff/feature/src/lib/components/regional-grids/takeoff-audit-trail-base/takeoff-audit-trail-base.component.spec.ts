import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffAuditTrailBaseComponent } from './takeoff-audit-trail-base.component';

describe('TakeoffAuditTrailBaseComponent', () => {
  let component: TakeoffAuditTrailBaseComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailBaseComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TakeoffAuditTrailBaseComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailBaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
