import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GraphicalTakeoffAuditTrailComponent } from './graphical-takeoff-audit-trail.component';

describe('GraphicalTakeoffAuditTrailComponent', () => {
  let component: GraphicalTakeoffAuditTrailComponent;
  let fixture: ComponentFixture<GraphicalTakeoffAuditTrailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GraphicalTakeoffAuditTrailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GraphicalTakeoffAuditTrailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
