import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ListManagerComponent } from './list-manager.component';
import { UiCommonModule } from '../../ui-common.module';

// Mock scrollIntoView for JSDOM
Element.prototype.scrollIntoView = jest.fn();

describe(ListManagerComponent.name, () => {
  let component: ListManagerComponent;
  let fixture: ComponentFixture<ListManagerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ListManagerComponent,
        UiCommonModule,
        FormsModule,
        RouterTestingModule,
        UiCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(ListManagerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function setupLists() {
    component.mapToItems = ['1', '2'];
    component.mappedItems = [
      { fieldName: 'code', fieldDisplayName: 'Code' },
      { fieldName: 'description', fieldDisplayName: 'Description' },
    ];
    component.availableItems = [
      { fieldName: 'one', fieldDisplayName: 'One' },
      { fieldName: 'two', fieldDisplayName: 'Two' },
      { fieldName: 'three', fieldDisplayName: 'Three' },
    ];
    component.originalAvailableItems = [
      { fieldName: 'one', fieldDisplayName: 'One' },
      { fieldName: 'two', fieldDisplayName: 'Two' },
      { fieldName: 'three', fieldDisplayName: 'Three' },
    ];
  }

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('clickList1', () => {
    it('should set selectedItemList1 to given index when item in list1 is clicked', () => {
      component.clickList1(1);
      expect(component.selectedItemList1).toBe(1);
      expect(component.selectedItemList2).toBe(0); // list2 selection unaffected
    });
  });

  describe('clickList2', () => {
    it('should set selectedItemList2 to given index when item in list2 is clicked', () => {
      component.clickList2(1);
      expect(component.selectedItemList2).toBe(1);
      expect(component.selectedItemList1).toBe(0); // list1 selection unaffected
    });
  });

  describe('onKeyDown', () => {
    it('should focus list1 when key "1" is pressed on the container', () => {
      const list1 = fixture.nativeElement.querySelector('#list-manager-list1');
      let spy = jest.spyOn(list1, 'focus');

      const event = new KeyboardEvent('keydown', { key: '1' });
      const dialog = fixture.nativeElement.querySelector('#list-manager');
      dialog.dispatchEvent(event);
      fixture.detectChanges();

      expect(spy).toHaveBeenCalled();
    });

    it('should focus list2 when key "2" is pressed on the container', () => {
      const list2 = fixture.nativeElement.querySelector('#list-manager-list2');
      let spy = jest.spyOn(list2, 'focus');

      const event = new KeyboardEvent('keydown', { key: '2' });
      const dialog = fixture.nativeElement.querySelector('#list-manager');
      dialog.dispatchEvent(event);
      fixture.detectChanges();

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onKeyDownList1', () => {
    it('should move focus to list2 when key "2" is pressed on list1', () => {
      const list1 = fixture.nativeElement.querySelector('#list-manager-list1');
      const list2 = fixture.nativeElement.querySelector('#list-manager-list2');
      let spy = jest.spyOn(list2, 'focus');

      const event = new KeyboardEvent('keydown', { key: '2' });
      list1.dispatchEvent(event);
      fixture.detectChanges();

      expect(spy).toHaveBeenCalled();
    });

    it('should assign, move, and remove items when Enter/Arrow/Delete keys are pressed on list1', () => {
      setupLists();
      component.selectedItemList1 = 0;
      component.selectedItemList2 = 0;

      const list1 = fixture.nativeElement.querySelector('#list-manager-list1');
      let event = new KeyboardEvent('keydown', { key: 'Enter' });
      list1.dispatchEvent(event);
      fixture.detectChanges();
      expect(component.mappedItems[0][component.keyPath]).toBe('one');

      event = new KeyboardEvent('keydown', { key: 'ArrowDown', ctrlKey: true });
      list1.dispatchEvent(event);
      fixture.detectChanges();
      expect(component.mappedItems[0][component.keyPath]).toBe('description');
      expect(component.mappedItems[1][component.keyPath]).toBe('one');

      event = new KeyboardEvent('keydown', { key: 'ArrowDown', ctrlKey: true });
      list1.dispatchEvent(event);
      fixture.detectChanges();
      expect(component.mappedItems[0][component.keyPath]).toBe('description'); //no change because already at the bottom
      expect(component.mappedItems[1][component.keyPath]).toBe('one'); //no change because already at the bottom

      event = new KeyboardEvent('keydown', { key: 'ArrowUp', ctrlKey: true });
      list1.dispatchEvent(event);
      fixture.detectChanges();
      expect(component.mappedItems[0][component.keyPath]).toBe('one');
      expect(component.mappedItems[1][component.keyPath]).toBe('description');

      event = new KeyboardEvent('keydown', { key: 'ArrowUp', ctrlKey: true });
      list1.dispatchEvent(event);
      fixture.detectChanges();
      expect(component.mappedItems[0][component.keyPath]).toBe('one'); //no change because already at the top
      expect(component.mappedItems[1][component.keyPath]).toBe('description'); //no change because already at the top

      event = new KeyboardEvent('keydown', { key: 'ArrowDown' });
      list1.dispatchEvent(event);
      fixture.detectChanges();
      expect(component.selectedItemList1).toBe(1);

      event = new KeyboardEvent('keydown', { key: 'ArrowUp' });
      list1.dispatchEvent(event);
      fixture.detectChanges();
      expect(component.selectedItemList1).toBe(0);

      event = new KeyboardEvent('keydown', { key: 'Delete' });
      list1.dispatchEvent(event);
      fixture.detectChanges();
      expect(component.mappedItems[component.selectedItemList1][component.keyPath]).toBeFalsy();
      expect(component.availableItems.length).toBe(3);

      event = new KeyboardEvent('keydown', { key: 'z' });
      list1.dispatchEvent(event);
      fixture.detectChanges();
    });
  });

  describe('onKeyUpList1', () => {
    it('should suppress default event behavior and not modify state when Enter key is released on list1', () => {
      setupLists();
      component.selectedItemList1 = 0;
      component.selectedItemList2 = 0;

      const list1 = fixture.nativeElement.querySelector('#list-manager-list1');
      const event = new KeyboardEvent('keyup', { key: 'Enter', bubbles: true, cancelable: true });
      list1.dispatchEvent(event);
      fixture.detectChanges();
      // mappedItems state must remain unchanged — keyup Enter only suppresses the event
      expect(component.mappedItems[0][component.keyPath]).toBe('code');
      expect(component.mappedItems.length).toBe(2);

      const eventz = new KeyboardEvent('keyup', { key: 'z' });
      list1.dispatchEvent(eventz);
      fixture.detectChanges();
    });
  });

  describe('onKeyDownList2', () => {
    it('should focus list1 when key "1" is pressed on list2', () => {
      const list1 = fixture.nativeElement.querySelector('#list-manager-list1');
      const list2 = fixture.nativeElement.querySelector('#list-manager-list2');
      let spy = jest.spyOn(list1, 'focus');

      const event = new KeyboardEvent('keydown', { key: '1' });
      list2.dispatchEvent(event);
      fixture.detectChanges();

      expect(spy).toHaveBeenCalled();
    });

    it('should assign item from available list and navigate when Enter/Arrow keys are pressed on list2', () => {
      setupLists();
      component.selectedItemList1 = 0;
      component.selectedItemList2 = 0;

      const list2 = fixture.nativeElement.querySelector('#list-manager-list2');
      list2.focus();

      let event = new KeyboardEvent('keydown', { key: 'Enter' });
      list2.dispatchEvent(event);
      fixture.detectChanges();
      expect(component.mappedItems[0][component.keyPath]).toBe('one');
      expect(component.availableItems[0][component.keyPath]).toBe('two');
      expect(component.availableItems.length).toBe(2);

      event = new KeyboardEvent('keydown', { key: 'ArrowDown' });
      list2.dispatchEvent(event);
      fixture.detectChanges();
      expect(component.selectedItemList2).toBe(1);

      event = new KeyboardEvent('keydown', { key: 'ArrowDown' });
      list2.dispatchEvent(event);
      fixture.detectChanges();
      expect(component.selectedItemList2).toBe(1); //still

      event = new KeyboardEvent('keydown', { key: 'ArrowUp' });
      list2.dispatchEvent(event);
      fixture.detectChanges();
      expect(component.selectedItemList2).toBe(0);

      event = new KeyboardEvent('keydown', { key: 'ArrowUp' });
      list2.dispatchEvent(event);
      fixture.detectChanges();
      expect(component.selectedItemList2).toBe(0); //still

      event = new KeyboardEvent('keydown', { key: 'z' });
      list2.dispatchEvent(event);
      fixture.detectChanges();
    });
  });

  describe('onKeyUpList2', () => {
    it('should suppress default event behavior and not modify state when Enter key is released on list2', () => {
      setupLists();
      component.selectedItemList1 = 0;
      component.selectedItemList2 = 0;

      const list2 = fixture.nativeElement.querySelector('#list-manager-list2');
      const event = new KeyboardEvent('keyup', { key: 'Enter', bubbles: true, cancelable: true });
      list2.dispatchEvent(event);
      fixture.detectChanges();
      // mappedItems and availableItems must remain unchanged — keyup Enter only suppresses the event
      expect(component.mappedItems[0][component.keyPath]).toBe('code');
      expect(component.availableItems.length).toBe(3);

      const eventz = new KeyboardEvent('keyup', { key: 'z' });
      list2.dispatchEvent(eventz);
      fixture.detectChanges();
    });
  });

  describe('doubleClickList2', () => {
    it('should assign item and auto-advance list1 selection when double-clicking list2, and remove item when double-clicking list1', () => {
      setupLists();
      component.selectedItemList1 = 0;
      component.selectedItemList2 = 0;
      fixture.detectChanges();

      let item = fixture.nativeElement.querySelector('#list-manager-list2-item1');
      let event = new MouseEvent('dblclick');
      item.dispatchEvent(event);
      fixture.detectChanges();
      expect(component.mappedItems[0][component.keyPath]).toBe('one');
      expect(component.selectedItemList1).toBe(1); // auto-advanced to next row

      component.selectedItemList1 = 0;
      item = fixture.nativeElement.querySelector('#list-manager-list1-item1');
      event = new MouseEvent('dblclick');
      item.dispatchEvent(event);
      fixture.detectChanges();
      expect(component.mappedItems[0][component.keyPath]).toBeFalsy();
    });
  });

  describe('onAssign', () => {
    it('should assign available item to mapped list, update available items, and emit validateMappedItems when onAssign is called', () => {
      setupLists();
      component.selectedItemList1 = 1;
      component.selectedItemList2 = 0;

      const spy = jest.spyOn(component.validateMappedItems, 'emit');
      component.onAssign();

      expect(component.mappedItems[1][component.keyPath]).toBe('one');
      expect(component.availableItems.length).toBe(2);
      expect(component.availableItems[0][component.keyPath]).toBe('two');
      expect(component.availableItems[1][component.keyPath]).toBe('three');
      expect(spy).toHaveBeenCalledWith(component.mappedItems);
      fixture.detectChanges();
    });
  });

  describe('onRemove', () => {
    it('should clear the mapped item and restore it to available items when onRemove is called', () => {
      setupLists();
      component.selectedItemList1 = 1;
      component.selectedItemList2 = 0;

      component.onRemove();

      expect(component.mappedItems[1][component.keyPath]).toBeFalsy();
      expect(component.availableItems.length).toBe(3);
    });
  });
});
