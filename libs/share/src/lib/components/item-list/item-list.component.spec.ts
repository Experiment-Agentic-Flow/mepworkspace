import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemListComponent } from './item-list.component';
import { Component } from '@angular/core';
import { By } from '@angular/platform-browser';

describe('ItemListComponent', () => {
  let component: ItemListComponent;
  let fixture: ComponentFixture<ItemListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ItemListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not render a list or list title when no items specified', () =>{
    component.items = null;
    component.listStyle = "card";
    component.iconClass = "list";
    component.title = "Takeoff Lists";

    fixture.detectChanges();

    const listContainer = fixture.debugElement.nativeElement.querySelector('.item-list-container');
    const listHeading = fixture.debugElement.nativeElement.querySelector('.list-title');
    expect(listContainer).toBeFalsy();
    expect(listHeading).toBeFalsy();
  });

  it('should display a list title when supplied', () =>{
    component.items = [{ name: 'item', id: '1001', sortOrder: 1}];
    component.listStyle = "card";
    component.iconClass = "list";
    component.title = "Takeoff Lists";

    fixture.detectChanges();

    const listWithTitle = fixture.debugElement.nativeElement.querySelector('.list-title');
    expect(listWithTitle.textContent.trim()).toBe('Takeoff Lists');
  });
  
  it('should display an item list in card view using the trimble icon class specified', () => {
    component.items = [{ name: 'item', id: '1001', sortOrder: 1}];
    component.listStyle = "card";
    component.iconClass = "folder";

    fixture.detectChanges();

    const listItem = fixture.debugElement.nativeElement.querySelector('.list-item-card');
    expect(listItem).toBeTruthy();
    expect(listItem.id).toBe('1001');

    const listItemIcon = fixture.debugElement.nativeElement.querySelector('.ticons.ticons-folder');
    expect(listItemIcon).toBeTruthy();
  });

  it('should display a item list in tile view using the trimble icon class specified', () => {
    component.items = [{ name: 'item', id: '1001', sortOrder: 1}];
    component.listStyle = "tile";
    component.iconClass = "list";
    component.displayName = ""
    fixture.detectChanges();

    const listItem = fixture.debugElement.nativeElement.querySelector('.list-item-tile');
    expect(listItem).toBeTruthy();
    expect(listItem.id).toBe('1001');

    const listItemIcon = fixture.debugElement.nativeElement.querySelector('.ticons.ticons-list');
    expect(listItemIcon).toBeTruthy();
  });

  it('should display the item text using the display name provided', () => {
    component.items = [{ name: 'item', id: '1001', sortOrder: 1}];
    component.listStyle = "tile";
    component.iconClass = "list";
    component.displayName = "name"
    fixture.detectChanges();

    const itemText = fixture.debugElement.query(By.css('.item-text')).nativeElement.textContent.trim();
    expect(itemText).toBe('item');
  });

  it('should emit the item when an item is selected', () => {
    component.items = [{ name: 'item', id: '1001', sortOrder: 1}];
    component.listStyle = "card";
    component.iconClass = "list";
    
    spyOn(component.selectedItemChanged, 'emit');
    fixture.detectChanges();

    const listItem = fixture.debugElement.nativeElement.querySelector('.list-item.list-item-card');
    listItem.click();

    expect(component.selectedItemChanged.emit).toHaveBeenCalledWith({ name: 'item', id: '1001', sortOrder: 1});
  });

  it('should render an element as active when activeElement is the current element', () =>{
    component.items = [{ name: 'item', id: '1001', sortOrder: 1}];
    component.listStyle = "card";
    component.cssClass = "list";
    component.title = "Takeoff Lists";
    component.activeElement = "1001";

    fixture.detectChanges();

    const listItem = fixture.debugElement.nativeElement.querySelector('.activeElement');

    expect(listItem).toBeTruthy();
  })
});
