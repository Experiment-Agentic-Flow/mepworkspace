import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffAuditTrailAssemblyDetailGridComponent } from './takeoff-audit-trail-assembly-detail-grid.component';

describe('TakeoffAuditTrailAssemblyDetailGridComponent ', () => {
  let component: TakeoffAuditTrailAssemblyDetailGridComponent ;
  let fixture: ComponentFixture<TakeoffAuditTrailAssemblyDetailGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TakeoffAuditTrailAssemblyDetailGridComponent ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailAssemblyDetailGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
