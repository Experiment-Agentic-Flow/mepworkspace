import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionboardProtectionComponent } from './distributionboard-protection.component';

describe('DistributionboardProtectionComponent', () => {
  let component: DistributionboardProtectionComponent;
  let fixture: ComponentFixture<DistributionboardProtectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionboardProtectionComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardProtectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
