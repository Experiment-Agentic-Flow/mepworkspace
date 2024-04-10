import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchInfographicComponent } from './search-infographic.component';

describe('SearchInfographicComponent', () => {
  let component: SearchInfographicComponent;
  let fixture: ComponentFixture<SearchInfographicComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [SearchInfographicComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchInfographicComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
