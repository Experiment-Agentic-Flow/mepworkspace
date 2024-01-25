import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionboardEarthingComponent } from './distributionboard-earthing.component';

describe('DistributionboardEarthingComponent', () => {
  let component: DistributionboardEarthingComponent;
  let fixture: ComponentFixture<DistributionboardEarthingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionboardEarthingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardEarthingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
