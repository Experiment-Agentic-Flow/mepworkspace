import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionBoardEarthingComponent } from './distributionboard-earthing.component';

describe('DistributionboardEarthingComponent', () => {
  let component: DistributionBoardEarthingComponent;
  let fixture: ComponentFixture<DistributionBoardEarthingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionBoardEarthingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionBoardEarthingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
