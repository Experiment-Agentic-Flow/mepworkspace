import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffAuditTrailGridComponent } from './takeoff-audit-trail-grid.component';

describe('TakeoffAuditTrailGridComponent', () => {
  let component: TakeoffAuditTrailGridComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailGridComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TakeoffAuditTrailGridComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
