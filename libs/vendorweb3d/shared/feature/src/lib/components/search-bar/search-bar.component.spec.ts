import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchBarComponent } from './search-bar.component';
import { FormsModule } from '@angular/forms';

describe('HomePageComponent', () => {
  let component: SearchBarComponent;
  let fixture: ComponentFixture<SearchBarComponent>;

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [
        SearchBarComponent,
      ],
      providers: [],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit when runSearch() is called', () => {
    const spy = jest.spyOn(component.startSearch, 'emit');

    component.searchQuery = 'test'

    component.runSearch();

    expect(spy).toHaveBeenCalledWith('test');
  })

  it('should clear search input', () => {
    component.searchQuery = 'test';

    component.clearSearch();

    expect(component.searchQuery).toEqual('');
  })
});
