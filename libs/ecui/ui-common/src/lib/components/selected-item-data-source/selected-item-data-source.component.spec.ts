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
    jest.resetAllMocks();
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
    it('should emit itemSelected with the matching item when select is called with a predicate', () => {
      const spy = jest.spyOn(component.itemSelected, 'emit');

      const items: any[] = ["test1", "test2", "test3"];
      component.items = items;

      const predicate = (item: any): boolean => item === "test2";
      component.select(predicate);

      fixture.detectChanges();
      expect(spy).toHaveBeenCalledWith("test2");
      expect(component.selectedItem).toBe("test2");
    });
  });

  describe('onBlur', () => {
    it('should emit itemSelected with the current selectedItem and mark for check when onBlur is called', () => {
      component["_selectedItem"] = "currentItem";
      const spy1 = jest.spyOn(component.itemSelected, 'emit');
      const spy2 = jest.spyOn(component["_cdr"], 'markForCheck');

      component.onBlur();

      expect(spy1).toHaveBeenCalledWith("currentItem");
      expect(spy2).toHaveBeenCalled();
    });
  });

});
