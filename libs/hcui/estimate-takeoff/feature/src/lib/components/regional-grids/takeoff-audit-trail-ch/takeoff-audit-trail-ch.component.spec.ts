import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffAuditTrailChComponent } from './takeoff-audit-trail-ch.component';

describe('TakeoffAuditTrailChComponent', () => {
  let component: TakeoffAuditTrailChComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailChComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TakeoffAuditTrailChComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailChComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
