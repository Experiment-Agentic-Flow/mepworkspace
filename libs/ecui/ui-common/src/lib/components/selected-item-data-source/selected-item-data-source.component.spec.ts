import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

import { GetSuggestionsDataSourceComponent } from '../get-suggestions-data-source/get-suggestions-data-source';
import { SelectedItemDataSourceComponent } from './selected-item-data-source.component';
import { KeysDownDirective } from '@hcworkspace/ecui/utils-common';

describe('SelectedItemDataSourceComponent', () => {
  let component: SelectedItemDataSourceComponent;
  let fixture: ComponentFixture<SelectedItemDataSourceComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        KeysDownDirective,
        FormsModule, 
        GetSuggestionsDataSourceComponent,
        SelectedItemDataSourceComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectedItemDataSourceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      component.selectedItem;
      expect(component).toBeDefined();
    });
  });

  describe('select', () => {
    it('should select the item', () => {
      const spy = jest.spyOn(component.itemSelected, 'emit');

      const items: any[] = ["test1", "test2", "test3"];
      component.items = items;

      //a predicate that selects the first item
      const predicate = (item: any): boolean => {
        return true;
      }
      component.select(predicate);

      fixture.detectChanges();
      expect(spy).toHaveBeenCalled();

      //because there is no way to write a predicate that selects anything but the first item, or a hardcoded item.
      expect(component.selectedItem).toBe("test1");
    });
  });

  describe('onBlur', () => {
    it('should blur', () => {
      const spy1 = jest.spyOn(component.itemSelected, 'emit');
      const spy2 = jest.spyOn(component["_cdr"], 'markForCheck');

      component.onBlur();

      expect(spy1).toHaveBeenCalled();
      expect(spy2).toHaveBeenCalled();
    });
  });

});
