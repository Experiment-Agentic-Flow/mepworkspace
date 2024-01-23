import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionboardComponent } from './distributionboard.component';

describe('DistributionboardComponent', () => {
  let component: DistributionboardComponent;
  let fixture: ComponentFixture<DistributionboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionboardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
