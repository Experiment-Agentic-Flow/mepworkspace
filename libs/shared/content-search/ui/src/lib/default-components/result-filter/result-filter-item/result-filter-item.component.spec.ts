import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ResultFilterItemComponent } from './result-filter-item.component';
import { ResultFilterCategory } from '../../../models/result-filter-category';
import { FormsModule } from '@angular/forms';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('ResultFilterItemComponent', () => {
  let component: ResultFilterItemComponent;
  let fixture: ComponentFixture<ResultFilterItemComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [ResultFilterItemComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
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
    it('should show maximum 5 result filter category items', () => {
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

      const filterItems = fixture.debugElement.queryAll(By.css('.filter-item'));
      expect(filterItems.length).toEqual(10);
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
      spyOn(component.filterItemSelectionChanged, 'emit');

      let inputs = fixture.debugElement
        .queryAll(By.css('.filter-item .filter-item-checkbox'))
        .map((item) => item.nativeElement as HTMLInputElement);
      inputs[0].click();

      expect(component.filterItemSelectionChanged.emit).toHaveBeenCalled();
    });
  });
});
