import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionboardConnectionComponent } from './distributionboard-connection.component';

describe('DistributionboardConnectionComponent', () => {
  let component: DistributionboardConnectionComponent;
  let fixture: ComponentFixture<DistributionboardConnectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionboardConnectionComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardConnectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
