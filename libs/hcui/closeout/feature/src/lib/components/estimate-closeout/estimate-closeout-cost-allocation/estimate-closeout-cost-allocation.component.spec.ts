import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateCloseoutCostAllocationComponent } from './estimate-closeout-cost-allocation.component';
import { CostAllocationGridComponent } from '../cost-allocation-grid/cost-allocation-grid.component';
import { MockComponent } from 'ng-mocks';

describe('EstimateCloseoutCostAllocationComponent', () => {
  let component: EstimateCloseoutCostAllocationComponent;
  let fixture: ComponentFixture<EstimateCloseoutCostAllocationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        EstimateCloseoutCostAllocationComponent,
        MockComponent(CostAllocationGridComponent)
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(EstimateCloseoutCostAllocationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render cost allocation grid', () => {
    const compiled = fixture.nativeElement;
    const gridElement = compiled.querySelector('mep-cost-allocation-grid');
    expect(gridElement).toBeTruthy();
  });
});
