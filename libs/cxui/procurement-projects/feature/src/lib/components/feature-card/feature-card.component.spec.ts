import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CxuiProcurementFeatureCards } from '@hcworkspace/cxui/procurement-projects/model';
import { FeatureCardComponent } from './feature-card.component';

describe('FeatureCardsComponent', () => {
  let component: FeatureCardComponent;
  let fixture: ComponentFixture<FeatureCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FeatureCardComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FeatureCardComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    component.featureCardModel = new CxuiProcurementFeatureCards();
    expect(component).toBeTruthy();
  });
});
