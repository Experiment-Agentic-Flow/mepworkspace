import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionBoardProtectionComponent } from './distributionboard-protection.component';

describe('DistributionboardProtectionComponent', () => {
  let component: DistributionBoardProtectionComponent;
  let fixture: ComponentFixture<DistributionBoardProtectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionBoardProtectionComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionBoardProtectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
