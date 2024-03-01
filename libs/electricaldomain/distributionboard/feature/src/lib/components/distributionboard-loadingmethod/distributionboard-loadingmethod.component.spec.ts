import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionBoardLoadingMethodComponent } from './distributionboard-loadingmethod.component';

describe('DistributionboardConnectionComponent', () => {
  let component: DistributionBoardLoadingMethodComponent;
  let fixture: ComponentFixture<DistributionBoardLoadingMethodComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionBoardLoadingMethodComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionBoardLoadingMethodComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
