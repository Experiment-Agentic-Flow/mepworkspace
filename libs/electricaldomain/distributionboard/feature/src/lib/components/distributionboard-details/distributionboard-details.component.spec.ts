import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionBoardDetailsComponent } from './distributionboard-details.component';

describe('DistributionboardDetailsComponent', () => {
  let component: DistributionBoardDetailsComponent;
  let fixture: ComponentFixture<DistributionBoardDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionBoardDetailsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionBoardDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
