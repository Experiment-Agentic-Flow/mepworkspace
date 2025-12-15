import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateCloseoutCostAllocationComponent } from './estimate-closeout-cost-allocation.component';

describe('EstimateCloseoutCostAllocationComponent', () => {
  let component: EstimateCloseoutCostAllocationComponent;
  let fixture: ComponentFixture<EstimateCloseoutCostAllocationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EstimateCloseoutCostAllocationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EstimateCloseoutCostAllocationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
