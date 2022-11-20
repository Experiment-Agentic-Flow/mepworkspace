import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { By } from '@angular/platform-browser';
import { ResultFilterItemComponent } from './result-filter-item.component';
import { ResultFilterCategory } from '../../interfaces/result-filter-category';

describe('ResultFilterItemComponent', () => {
  let component: ResultFilterItemComponent;
  let fixture: ComponentFixture<ResultFilterItemComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ResultFilterItemComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ResultFilterItemComponent);
    component = fixture.componentInstance;
    component.filterCategory = {
      filterTitle: 'Manufacturer',
      filterItems: [
        'manufacturer-1',
        'manufacturer-2',
        'manufacturer-3',
        'manufacturer-4',
        'manufacturer-5',
        'manufacturer-6',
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
              'manufacturer-1',
              'manufacturer-2',
              'manufacturer-3',
              'manufacturer-4',
              'manufacturer-5',
              'manufacturer-6',
            ],
          } as ResultFilterCategory,
        } as any,
      });
      fixture.detectChanges();

      const filterItems = fixture.debugElement.queryAll(By.css('.filter-item'));
      expect(filterItems.length).toEqual(5);
    });
  });
});
