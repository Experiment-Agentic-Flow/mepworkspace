import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { InsertColumnComponent } from './insert-column.component';
import { InsertColumnManager } from './insert-column-manager';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { UiCommonModule, FieldInfoSelectionMode, KeyboardEventKey } from '@hcworkspace/ecui/ui-common';

describe('InsertColumnComponent', () => {
  let component: InsertColumnComponent;
  let fixture: ComponentFixture<InsertColumnComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        UiCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        InsertColumnComponent,
      ],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(InsertColumnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('onSelectedFieldIds', () => {
    it('should set selectedIds, invoke insertedCallback, and emit close when fieldSelectionMode is Single', () => {
      const selectedIds = ['1', '2'];
      const insertedCallbackMock = jest.fn();
      component.fieldSelectionMode = FieldInfoSelectionMode.Single;
      component.insertColumnManager = new InsertColumnManager();
      component.insertColumnManager.insertedCallback = insertedCallbackMock;
      const closeSpy = jest.spyOn(component.close, 'emit');

      component.onSelectedFieldIds(selectedIds);

      expect(component.selectedIds).toEqual(selectedIds);
      expect(insertedCallbackMock).toHaveBeenCalledWith(selectedIds);
      expect(closeSpy).toHaveBeenCalledTimes(1);
    });

    it('should set selectedIds to empty array and not emit close when fieldSelectionMode is Multiple and undefined is passed', () => {
      component.fieldSelectionMode = FieldInfoSelectionMode.Multiple;
      const closeSpy = jest.spyOn(component.close, 'emit');

      component.onSelectedFieldIds(undefined);

      expect(component.selectedIds).toEqual([]);
      expect(closeSpy).not.toHaveBeenCalled();
    });

    it('should set selectedIds and not emit close when fieldSelectionMode is Multiple', () => {
      const selectedIds = ['1', '2', '3'];
      component.fieldSelectionMode = FieldInfoSelectionMode.Multiple;
      const closeSpy = jest.spyOn(component.close, 'emit');

      component.onSelectedFieldIds(selectedIds);

      expect(component.selectedIds).toEqual(selectedIds);
      expect(closeSpy).not.toHaveBeenCalled();
    });
  });

  describe('init', () => {
    it('should clear selectedIds and reset search text when called', () => {
      component.selectedIds = ['1', '2'];
      component.searchTextLogic.value = 'test';

      component.init();

      expect(component.selectedIds).toEqual([]);
      expect(component.searchTextLogic.value).toBe('');
    });

    it('should request focus on the search input when called', () => {
      const focusSpy = jest.spyOn(component.focusHelper, 'requestFocusOnId');

      component.init();

      expect(focusSpy).toHaveBeenCalledWith('searchTextInput');
    });
  });

  describe('onKeyDown', () => {
    it('should emit close when the Escape key is pressed', () => {
      const closeSpy = jest.spyOn(component.close, 'emit');

      component.onKeyDown({ key: KeyboardEventKey.Escape } as KeyboardEvent);

      expect(closeSpy).toHaveBeenCalledTimes(1);
    });

    it('should not emit close when a non-Escape key is pressed', () => {
      const closeSpy = jest.spyOn(component.close, 'emit');

      component.onKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);

      expect(closeSpy).not.toHaveBeenCalled();
    });
  });

  describe('hiddenMembers', () => {
    it('should return hiddenMembers from the manager when manager is set', () => {
      const manager = new InsertColumnManager();
      manager.hiddenMembers = ['hidden1', 'hidden2'];
      component.insertColumnManager = manager;

      expect(component.hiddenMembers).toBe(manager.hiddenMembers);
    });

    it('should return empty array when manager is undefined', () => {
      component.insertColumnManager = undefined;

      expect(component.hiddenMembers).toEqual([]);
    });
  });

  describe('onInsertColumn', () => {
    it('should invoke insertedCallback with selectedIds and emit close when manager has a callback', () => {
      const selectedIds = ['a', 'b'];
      const insertedCallbackMock = jest.fn();
      component.insertColumnManager = new InsertColumnManager();
      component.insertColumnManager.insertedCallback = insertedCallbackMock;
      component.selectedIds = selectedIds;
      const closeSpy = jest.spyOn(component.close, 'emit');

      component.onInsertColumn();

      expect(insertedCallbackMock).toHaveBeenCalledWith(selectedIds);
      expect(closeSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit close without throwing when manager is undefined', () => {
      component.insertColumnManager = undefined;
      const closeSpy = jest.spyOn(component.close, 'emit');

      component.onInsertColumn();

      expect(closeSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('displayCategories', () => {
    it('should return displayCategories from the manager when manager is set', () => {
      const manager = new InsertColumnManager();
      manager.displayCategories = [];
      component.insertColumnManager = manager;

      expect(component.displayCategories).toBe(manager.displayCategories);
    });

    it('should return empty array when manager is undefined', () => {
      component.insertColumnManager = undefined;

      expect(component.displayCategories).toEqual([]);
    });
  });

  describe('disabledMembers', () => {
    it('should return disabledMembers from the manager when manager is set', () => {
      const manager = new InsertColumnManager();
      manager.disabledMembers = ['member1', 'member2'];
      component.insertColumnManager = manager;

      expect(component.disabledMembers).toBe(manager.disabledMembers);
    });

    it('should return empty array when manager is undefined', () => {
      component.insertColumnManager = undefined;

      expect(component.disabledMembers).toEqual([]);
    });
  });

  describe('rightIcon', () => {
    it('should return empty string when searchTextLogic has no value', () => {
      expect(component.rightIcon).toBe('');
    });

    it('should return cancel when searchTextLogic has a value', () => {
      component.searchTextLogic.value = 'search term';

      expect(component.rightIcon).toBe('cancel');
    });
  });

  describe('clearAndFocus', () => {
    it('should clear search text value and reset rightIcon when called', () => {
      component.searchTextLogic.value = 'existing text';
      expect(component.rightIcon).toBe('cancel');

      component.clearAndFocus();

      expect(component.searchTextLogic.value).toBe('');
      expect(component.rightIcon).toBe('');
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
