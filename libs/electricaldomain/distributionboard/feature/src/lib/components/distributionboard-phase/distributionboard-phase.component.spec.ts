import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionboardPhaseComponent } from './distributionboard-phase.component';

describe('DistributionboardPhaseComponent', () => {
  let component: DistributionboardPhaseComponent;
  let fixture: ComponentFixture<DistributionboardPhaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionboardPhaseComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardPhaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
