import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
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

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        ListManagerComponent,
        UiCommonModule, FormsModule, RouterTestingModule, UiCommonModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations:[],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ListManagerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function setupLists() {
    component.mapToItems = ["1", "2"];
    component.mappedItems = [{fieldName: "code", fieldDisplayName: "Code"}, {fieldName: "description", fieldDisplayName: "Description"}];
    component.availableItems = [{fieldName: "one", fieldDisplayName: "One"}, {fieldName: "two", fieldDisplayName: "Two"}, {fieldName: "three", fieldDisplayName: "Three"}];
    component.originalAvailableItems = [{fieldName: "one", fieldDisplayName: "One"}, {fieldName: "two", fieldDisplayName: "Two"}, {fieldName: "three", fieldDisplayName: "Three"}];
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should clickList1', () => {
    component.clickList1(1);
    expect(component.selectedItemList1).toBe(1);
  });

  it('should clickList2', () => {
    component.clickList2(1);
    expect(component.selectedItemList2).toBe(1);
  });

  it('should onKeyDown 1', () => {
    const list1 = fixture.nativeElement.querySelector("#list-manager-list1");
    let spy = jest.spyOn(list1, 'focus');

    const event = new KeyboardEvent('keydown', {key: '1'});
    const dialog = fixture.nativeElement.querySelector("#list-manager");
    dialog.dispatchEvent(event);
    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
  });

  it('should onKeyDown 2', () => {
    const list2 = fixture.nativeElement.querySelector("#list-manager-list2");
    let spy = jest.spyOn(list2, 'focus');

    const event = new KeyboardEvent('keydown', {key: '2'});
    const dialog = fixture.nativeElement.querySelector("#list-manager");
    dialog.dispatchEvent(event);
    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
  });

  it('should onKeyDownList1 2', () => {
    const list1 = fixture.nativeElement.querySelector("#list-manager-list1");
    const list2 = fixture.nativeElement.querySelector("#list-manager-list2");
    let spy = jest.spyOn(list2, 'focus');

    const event = new KeyboardEvent('keydown', {key: '2'});
    list1.dispatchEvent(event);
    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
  });

  it('should onKeyDownList1', () => {
    setupLists();
    component.selectedItemList1 = 0;
    component.selectedItemList2 = 0;

    const list1 = fixture.nativeElement.querySelector("#list-manager-list1");
    let event = new KeyboardEvent('keydown', {key: 'Enter'});
    list1.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.mappedItems[0][component.keyPath]).toBe("one");

    event = new KeyboardEvent('keydown', {key: 'ArrowDown', ctrlKey: true});
    list1.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.mappedItems[0]).toBeFalsy;
    expect(component.mappedItems[1][component.keyPath]).toBe("one");

    event = new KeyboardEvent('keydown', {key: 'ArrowDown', ctrlKey: true});
    list1.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.mappedItems[0]).toBeFalsy; //no change because already at the bottom
    expect(component.mappedItems[1][component.keyPath]).toBe("one"); //no change because already at the bottom

    event = new KeyboardEvent('keydown', {key: 'ArrowUp', ctrlKey: true});
    list1.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.mappedItems[0][component.keyPath]).toBe("one");
    expect(component.mappedItems[1]).toBeFalsy;

    event = new KeyboardEvent('keydown', {key: 'ArrowUp', ctrlKey: true});
    list1.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.mappedItems[0][component.keyPath]).toBe("one"); //no change because already at the top
    expect(component.mappedItems[1]).toBeFalsy; //no change because already at the top

    event = new KeyboardEvent('keydown', {key: 'ArrowDown'});
    list1.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.selectedItemList1).toBe(1);

    event = new KeyboardEvent('keydown', {key: 'ArrowUp'});
    list1.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.selectedItemList1).toBe(0);

    event = new KeyboardEvent('keydown', {key: 'Delete'});
    list1.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.mappedItems[component.selectedItemList1][component.keyPath]).toBeFalsy();
    expect(component.availableItems.length).toBe(3);

    event = new KeyboardEvent('keydown', {key: 'z'});
    list1.dispatchEvent(event);
    fixture.detectChanges();
  });

  it('should onKeyUpList1', () => {
    setupLists();
    component.selectedItemList1 = 0;
    component.selectedItemList2 = 0;

    const list1 = fixture.nativeElement.querySelector("#list-manager-list1");
    const event = new KeyboardEvent('keyup', {key: 'Enter'});
    list1.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.mappedItems[0][component.keyPath]).toBe("code");

    const eventz = new KeyboardEvent('keyup', {key: 'z'});
    list1.dispatchEvent(eventz);
    fixture.detectChanges();
  });

  it('should onKeyDownList2 1', () => {
    const list1 = fixture.nativeElement.querySelector("#list-manager-list1");
    const list2 = fixture.nativeElement.querySelector("#list-manager-list2");
    let spy = jest.spyOn(list1, 'focus');

    const event = new KeyboardEvent('keydown', {key: '1'});
    list2.dispatchEvent(event);
    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
  });

  it('should onKeyDownList2', () => {
    setupLists();
    component.selectedItemList1 = 0;
    component.selectedItemList2 = 0;

    const list2 = fixture.nativeElement.querySelector("#list-manager-list2");
    list2.focus();

    let event = new KeyboardEvent('keydown', {key: 'Enter'});
    list2.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.mappedItems[0][component.keyPath]).toBe("one");
    expect(component.availableItems[0][component.keyPath]).toBe("two");
    expect(component.availableItems.length).toBe(2);

    event = new KeyboardEvent('keydown', {key: 'ArrowDown'});
    list2.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.selectedItemList2).toBe(1);

    event = new KeyboardEvent('keydown', {key: 'ArrowDown'});
    list2.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.selectedItemList2).toBe(1); //still

    event = new KeyboardEvent('keydown', {key: 'ArrowUp'});
    list2.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.selectedItemList2).toBe(0);

    event = new KeyboardEvent('keydown', {key: 'ArrowUp'});
    list2.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.selectedItemList2).toBe(0); //still

    event = new KeyboardEvent('keydown', {key: 'z'});
    list2.dispatchEvent(event);
    fixture.detectChanges();
  });

  it('should onKeyUpList2', () => {
    setupLists();
    component.selectedItemList1 = 0;
    component.selectedItemList2 = 0;

    const list2 = fixture.nativeElement.querySelector("#list-manager-list2");
    const event = new KeyboardEvent('keyup', {key: 'Enter'});
    list2.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.mappedItems[0][component.keyPath]).toBe("code");

    const eventz = new KeyboardEvent('keyup', {key: 'z'});
    list2.dispatchEvent(eventz);
    fixture.detectChanges();
  });

  it('should double click List1 and List2', () => {
    setupLists();
    component.selectedItemList1 = 0;
    component.selectedItemList2 = 0;
    fixture.detectChanges();

    let item = fixture.nativeElement.querySelector("#list-manager-list2-item1");
    let event = new MouseEvent('dblclick');
    item.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.mappedItems[0][component.keyPath]).toBe("one");

    component.selectedItemList1 = 0;
    item = fixture.nativeElement.querySelector("#list-manager-list1-item1");
    event = new MouseEvent('dblclick');
    item.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.mappedItems[0][component.keyPath]).toBeFalsy();
  });

  it('should assign and remove buttons', waitForAsync(() => {
    setupLists();
    component.selectedItemList1 = 1;
    component.selectedItemList2 = 0;

    const spy = jest.spyOn(component.validateMappedItems, "emit");
    component.onAssign();
    expect(component.mappedItems[0][component.keyPath]).toBe("code");
    expect(component.availableItems.length).toBe(2);
    expect(component.availableItems[0][component.keyPath]).toBe("two");
    expect(spy).toHaveBeenCalled();    
    fixture.detectChanges();

    component.onRemove();
    expect(component.mappedItems[1][component.keyPath]).toBeFalsy();
    expect(component.availableItems.length).toBe(3);
  }));
});