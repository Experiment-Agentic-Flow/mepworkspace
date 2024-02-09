import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RecommendedTakeoffSearchComponent } from './recommended-takeoff-search.component';


describe('RecommendedTakeoffSearchComponent', () => {
  let component: RecommendedTakeoffSearchComponent;
  let fixture: ComponentFixture<RecommendedTakeoffSearchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RecommendedTakeoffSearchComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RecommendedTakeoffSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });
});