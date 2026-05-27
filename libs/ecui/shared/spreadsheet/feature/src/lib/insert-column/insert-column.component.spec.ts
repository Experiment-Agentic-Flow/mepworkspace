import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { InsertColumnComponent } from './insert-column.component';
import { InsertColumnManager } from './insert-column-manager';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { UiCommonModule, FieldInfoSelectionMode } from '@hcworkspace/ecui/ui-common';

describe('InsertColumnComponent', () => {
  let component: InsertColumnComponent;
  let fixture: ComponentFixture<InsertColumnComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, UiCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        InsertColumnComponent
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InsertColumnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('general', () => {
    it('should handle insert-column flows', () => {
      const selectedIds = ['1', '2'];
      component.fieldSelectionMode = FieldInfoSelectionMode.Single;
      component.insertColumnManager = new InsertColumnManager();
      component.insertColumnManager.insertedCallback = ids => {
        ids = selectedIds;
      };
      const closeSpy = jest.spyOn(component.close, 'emit');
      component.onSelectedFieldIds(selectedIds);
      expect(closeSpy).toHaveBeenCalled();

      // Multiple
      component.fieldSelectionMode = FieldInfoSelectionMode.Multiple;
      component.onSelectedFieldIds(undefined);
      expect(closeSpy).toHaveBeenCalled();

      // init
      component.init();
      expect(component.selectedIds.length).toBe(0);

      // Insert column manager get properties
      expect(component.displayCategories).toBeDefined();
      expect(component.disabledMembers).toBeDefined();

      // Else part
      component.insertColumnManager = undefined;
      component.onInsertColumn();
      expect(closeSpy).toHaveBeenCalled();

      expect(component.displayCategories).toBeDefined();
      expect(component.disabledMembers).toBeDefined();

      expect(component.rightIcon).toBe('');
      component.searchTextLogic.value = 'a';
      expect(component.rightIcon).toBe('cancel');
      component.clearAndFocus();
      expect(component.rightIcon).toBe('');
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
