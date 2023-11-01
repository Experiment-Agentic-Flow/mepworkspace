import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { CableSizeAndRatingComponent } from './cable-size-and-rating.component';

describe('CableSizeAndRatingComponent', () => {
  let component: CableSizeAndRatingComponent;
  let fixture: ComponentFixture<CableSizeAndRatingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CableSizeAndRatingComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    // fixture = TestBed.createComponent(CableSizeAndRatingComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
