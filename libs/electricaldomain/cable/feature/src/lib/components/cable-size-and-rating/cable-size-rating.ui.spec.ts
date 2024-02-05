import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableSizeRatingUi } from '../cable-size-and-rating/cable-size-rating.ui';

describe('CableSizeRatingUi', () => {
  let component: CableSizeRatingUi;
  let fixture: ComponentFixture<CableSizeRatingUi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableSizeRatingUi],
    }).compileComponents();

    fixture = TestBed.createComponent(CableSizeRatingUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
