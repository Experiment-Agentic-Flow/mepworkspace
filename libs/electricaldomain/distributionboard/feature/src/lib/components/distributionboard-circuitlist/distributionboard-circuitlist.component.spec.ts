import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionboardCircuitlistComponent } from './distributionboard-circuitlist.component';

describe('DistributionboardCircuitlistComponent', () => {
  let component: DistributionboardCircuitlistComponent;
  let fixture: ComponentFixture<DistributionboardCircuitlistComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionboardCircuitlistComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardCircuitlistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
