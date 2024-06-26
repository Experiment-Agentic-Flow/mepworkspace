import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionboardConnectionTypeComponent } from './distributionboard-connection-type.component';

describe('DistributionboardConnectionTypeComponent', () => {
  let component: DistributionboardConnectionTypeComponent;
  let fixture: ComponentFixture<DistributionboardConnectionTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionboardConnectionTypeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardConnectionTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
