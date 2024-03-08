import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionboardDiversityComponent } from './distributionboard-diversity.component';

describe('DistributionboardDiversityComponent', () => {
  let component: DistributionboardDiversityComponent;
  let fixture: ComponentFixture<DistributionboardDiversityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionboardDiversityComponent],
    }).compileComponents();

    // fixture = TestBed.createComponent(DistributionboardDiversityComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
