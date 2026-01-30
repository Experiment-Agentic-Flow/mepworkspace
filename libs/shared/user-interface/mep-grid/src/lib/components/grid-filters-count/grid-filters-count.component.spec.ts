import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { GridFiltersCountComponent } from './grid-filters-count.component';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('GridFiltersCountComponent', () => {
  let component: GridFiltersCountComponent;
  let fixture: ComponentFixture<GridFiltersCountComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        GridFiltersCountComponent,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              mepGrid: {
                toolbar: {
                  clearFilters: 'Clear filters',
                },
              },
            },
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(GridFiltersCountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Component Creation', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should have default input values', () => {
      expect(component.filtersCount()).toBe(0);
    });
  });

  describe('Filter Count Display', () => {
    it('should display zero filters by default', () => {
      const filtersLabel = fixture.nativeElement.querySelector('.filters-label');
      expect(filtersLabel.textContent.trim()).toBe('0');
    });
    it('should display filters count', () => {
      fixture.componentRef.setInput('filtersCount', 5);
      fixture.detectChanges();

      const filtersLabel = fixture.nativeElement.querySelector('.filters-label');
      expect(filtersLabel.textContent.trim()).toBe('5');
    });

    it('should update display when filtersCount input changes', () => {
      // Start with 3 filters
      fixture.componentRef.setInput('filtersCount', 3);
      fixture.detectChanges();
      let filtersLabel = fixture.nativeElement.querySelector('.filters-label');
      expect(filtersLabel.textContent.trim()).toBe('3');

      // Change to 7 filters
      fixture.componentRef.setInput('filtersCount', 7);
      fixture.detectChanges();
      filtersLabel = fixture.nativeElement.querySelector('.filters-label');
      expect(filtersLabel.textContent.trim()).toBe('7');
    });
  });

  describe('Clear Filters Button', () => {
    it('should emit clearFiltersClicked event when clicked', () => {
      jest.spyOn(component.clearFiltersClicked, 'emit');

      const button = fixture.nativeElement.querySelector('.btn-clear-filters');
      button.click();

      expect(component.clearFiltersClicked.emit).toHaveBeenCalledWith();
    });
  });
});
