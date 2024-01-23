import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionboardLoadingMethodComponent } from './distributionboard-loadingmethod.component';

describe('DistributionboardConnectionComponent', () => {
  let component: DistributionboardLoadingMethodComponent;
  let fixture: ComponentFixture<DistributionboardLoadingMethodComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionboardLoadingMethodComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardLoadingMethodComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
