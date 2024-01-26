import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionboardDetailsComponent } from './distributionboard-details.component';

describe('DistributionboardDetailsComponent', () => {
  let component: DistributionboardDetailsComponent;
  let fixture: ComponentFixture<DistributionboardDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionboardDetailsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
