import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { ResultFilterItemComponent } from './result-filter-item.component';
import { ResultFilterCategory } from '../../../models/result-filter-category';
import { FormsModule } from '@angular/forms';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxTooltipComponent } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';

describe('ResultFilterItemComponent', () => {
  let component: ResultFilterItemComponent;
  let fixture: ComponentFixture<ResultFilterItemComponent>;

  beforeEach(waitForAsync(() => {
    jest.clearAllMocks();
    TestBed.configureTestingModule({
      imports: [FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      declarations: [ResultFilterItemComponent, MockComponent(DxTooltipComponent)],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ResultFilterItemComponent);
    component = fixture.componentInstance;
    component.filterCategory = {
      filterTitle: 'Manufacturer',
      filterItems: [
        { description: 'manufacturer-1', isSelected: false },
        { description: 'manufacturer-2', isSelected: false },
        { description: 'manufacturer-3', isSelected: false },
        { description: 'manufacturer-4', isSelected: false },
        { description: 'manufacturer-5', isSelected: false },
        { description: 'manufacturer-6', isSelected: false },
        { description: 'manufacturer-7', isSelected: false },
        { description: 'manufacturer-8', isSelected: false },
        { description: 'manufacturer-9', isSelected: false },
        { description: 'manufacturer-10', isSelected: false },
        { description: 'manufacturer-11', isSelected: false },
      ],
    } as ResultFilterCategory;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('Filter Category Items', () => {
    it('should show maximum 4 result filter category items initially', () => {
      component.ngOnChanges({
        filterCategory: {
          currentValue: {
            filterTitle: 'Manufacturer',
            filterItems: [
              { description: 'manufacturer-1', isSelected: false },
              { description: 'manufacturer-2', isSelected: false },
              { description: 'manufacturer-3', isSelected: false },
              { description: 'manufacturer-4', isSelected: false },
              { description: 'manufacturer-5', isSelected: false },
              { description: 'manufacturer-6', isSelected: false },
              { description: 'manufacturer-7', isSelected: false },
              { description: 'manufacturer-8', isSelected: false },
              { description: 'manufacturer-9', isSelected: false },
              { description: 'manufacturer-10', isSelected: false },
              { description: 'manufacturer-11', isSelected: false },
            ],
          } as ResultFilterCategory,
        } as any,
      });
      fixture.detectChanges();

      const filterItems = fixture.debugElement.queryAll(By.css('.result-filter-item .filter-item'));
      expect(filterItems.length).toEqual(4);
    });

    it('should show all filter category items after clicking the see more option ', () => {
      component.ngOnChanges({
        filterCategory: {
          currentValue: {
            filterTitle: 'Manufacturer',
            filterItems: [
              { description: 'manufacturer-1', isSelected: false },
              { description: 'manufacturer-2', isSelected: false },
              { description: 'manufacturer-3', isSelected: false },
              { description: 'manufacturer-4', isSelected: false },
              { description: 'manufacturer-5', isSelected: false },
              { description: 'manufacturer-6', isSelected: false },
              { description: 'manufacturer-7', isSelected: false },
              { description: 'manufacturer-8', isSelected: false },
              { description: 'manufacturer-9', isSelected: false },
              { description: 'manufacturer-10', isSelected: false },
              { description: 'manufacturer-11', isSelected: false },
            ],
          } as ResultFilterCategory,
        } as any,
      });

      const showMoreOption = fixture.debugElement.query(By.css('.show-more')).nativeElement as HTMLDivElement;
      showMoreOption.click();

      fixture.detectChanges();

      const filterItems = fixture.debugElement.queryAll(By.css('.filter-item'));
      expect(filterItems.length).toEqual(11);

      const showLessOption = fixture.debugElement.query(By.css('.show-less')).nativeElement as HTMLDivElement;
      showLessOption.click();
      fixture.detectChanges();

      const filteredItemsLess = fixture.debugElement.queryAll(By.css('.filter-item'));
      expect(filteredItemsLess.length).toEqual(4);
    });
  });

  describe('onFilterItemSelectionChanged', () => {
    it('should emit action when filter item checkbox click', () => {
      component.ngOnChanges({
        filterCategory: {
          currentValue: {
            filterTitle: 'Manufacturer',
            filterItems: [
              { description: 'manufacturer-1', isSelected: false },
              { description: 'manufacturer-2', isSelected: false },
              { description: 'manufacturer-3', isSelected: false },
              { description: 'manufacturer-4', isSelected: false },
              { description: 'manufacturer-5', isSelected: false },
              { description: 'manufacturer-6', isSelected: false },
              { description: 'manufacturer-7', isSelected: false },
              { description: 'manufacturer-8', isSelected: false },
              { description: 'manufacturer-9', isSelected: false },
              { description: 'manufacturer-10', isSelected: false },
              { description: 'manufacturer-11', isSelected: false },
            ],
          } as ResultFilterCategory,
        } as any,
      });
      fixture.detectChanges();
      jest.spyOn(component.filterItemSelectionChanged, 'emit');

      let inputs = fixture.debugElement
        .queryAll(By.css('.filter-item .filter-item-checkbox'))
        .map((item) => item.nativeElement as HTMLInputElement);
      inputs[0].click();

      expect(component.filterItemSelectionChanged.emit).toHaveBeenCalled();
    });
  });

  describe('See more filters option', () => {
    it('should be visible when there are more than 4 filter category items', () => {
      const showMoreOption = fixture.debugElement.query(By.css('.show-more')).nativeElement as HTMLDivElement;
      fixture.detectChanges();

      expect(showMoreOption).toBeTruthy();
    });

    it('should not be visible when there are less than 4 filter category items', () => {
      component.ngOnChanges({
        filterCategory: {
          currentValue: {
            filterTitle: 'Manufacturer',
            filterItems: [
              { description: 'manufacturer-1', isSelected: false },
              { description: 'manufacturer-2', isSelected: false },
              { description: 'manufacturer-3', isSelected: false },
            ],
          } as ResultFilterCategory,
        } as any,
      });
      fixture.detectChanges();

      const showMoreOption = fixture.debugElement.query(By.css('.show-more'))?.nativeElement as HTMLDivElement;
      expect(showMoreOption).toBeFalsy();
    });
  });

  describe('Should handle see less method', () => {
    it('should be visible when there are more than 4 filter category items', () => {
      const showMoreOption = fixture.debugElement.query(By.css('.show-more')).nativeElement as HTMLDivElement;
      fixture.detectChanges();

      expect(showMoreOption).toBeTruthy();
    });

    it('should not be visible when there are less than 4 filter category items', () => {
      component.ngOnChanges({
        filterCategory: {
          currentValue: {
            filterTitle: 'Manufacturer',
            filterItems: [
              { description: 'manufacturer-1', isSelected: false },
              { description: 'manufacturer-2', isSelected: false },
              { description: 'manufacturer-3', isSelected: false },
              { description: 'manufacturer-4', isSelected: false },
              { description: 'manufacturer-5', isSelected: false },
              { description: 'manufacturer-6', isSelected: false },
              { description: 'manufacturer-7', isSelected: false },
              { description: 'manufacturer-8', isSelected: false },
              { description: 'manufacturer-9', isSelected: false },
              { description: 'manufacturer-10', isSelected: false },
              { description: 'manufacturer-11', isSelected: false },
            ],
          } as ResultFilterCategory,
        } as any,
      });

      expect(component.isShowMoreFiltersVisible).toBeTruthy()

      fixture.detectChanges();
      component.showLessFilters();

      expect(component.isShowMoreFiltersVisible).toBeTruthy()
      expect(component.filterCategoryItems.length).toEqual(4)
    });
  });
});
