import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffAuditTrailUkComponent } from './takeoff-audit-trail-uk.component';

describe('TakeoffAuditTrailUkComponent', () => {
  let component: TakeoffAuditTrailUkComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailUkComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TakeoffAuditTrailUkComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailUkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
