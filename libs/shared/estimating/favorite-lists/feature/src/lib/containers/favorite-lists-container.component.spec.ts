import { TestBed, waitForAsync } from '@angular/core/testing';
import { FavoriteListsContainerComponent } from './favorite-lists-container.component';

describe('FavoriteListsContainerComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [],
      declarations: [FavoriteListsContainerComponent],
      providers: [],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(FavoriteListsContainerComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });
});
