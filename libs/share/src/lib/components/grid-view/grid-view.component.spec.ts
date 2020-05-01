import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { GridViewComponent } from './grid-view.component';
import { Component, ElementRef } from '@angular/core';
import { By } from '@angular/platform-browser';
import { MockComponent } from 'ng-mocks';
import { ScrollIntoViewDirective } from '../../directives/scroll-into-view/scroll-into-view.directive';

describe('ItemListComponent', () => {
  let component: GridViewComponent;
  let fixture: ComponentFixture<GridViewComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GridViewComponent, MockComponent(ScrollIntoViewDirective) ],
      providers: [ ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GridViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not render the grid of items or a title when no items have been specified', () =>{
    component.items = null;
    component.gridStyle = "card";
    component.iconClass = "list";
    component.title = "Title";

    fixture.detectChanges();

    const listContainer = fixture.debugElement.nativeElement.querySelector('.item-grid-container');
    const listTitle = fixture.debugElement.nativeElement.querySelector('.grid-title');
    expect(listContainer).toBeFalsy();
    expect(listTitle).toBeFalsy();
  });

  it('should display a list title when supplied', () =>{
    component.items = [{ name: 'item', id: '1001', sortOrder: 1}];
    component.gridStyle = "card";
    component.iconClass = "list";
    component.title = "Title";

    fixture.detectChanges();

    const listWithTitle = fixture.debugElement.nativeElement.querySelector('.grid-title');
    expect(listWithTitle.textContent.trim()).toBe('Title');
  });
  
  it('should display the grid of items in card view using the trimble icon class specified', () => {
    component.items = [{ name: 'item', id: '1001', sortOrder: 1}];
    component.gridStyle = "card";
    component.iconClass = "folder";

    fixture.detectChanges();

    const listItem = fixture.debugElement.nativeElement.querySelector('.grid-item-card');
    expect(listItem).toBeTruthy();
    expect(listItem.id).toBe('1001');

    const listItemIcon = fixture.debugElement.nativeElement.querySelector('.ticons.ticons-folder');
    expect(listItemIcon).toBeTruthy();
  });

  it('should display the grid of items in tile view using the trimble icon class specified', () => {
    component.items = [{ name: 'item', id: '1001', sortOrder: 1}];
    component.gridStyle = "tile";
    component.iconClass = "list";
    component.displayName = ""
    fixture.detectChanges();

    const listItem = fixture.debugElement.nativeElement.querySelector('.grid-item-tile');
    expect(listItem).toBeTruthy();
    expect(listItem.id).toBe('1001');

    const listItemIcon = fixture.debugElement.nativeElement.querySelector('.ticons.ticons-list');
    expect(listItemIcon).toBeTruthy();
  });

  it('should display the item text using the display name provided', () => {
    component.items = [{ name: 'item', id: '1001', sortOrder: 1}];
    component.gridStyle = "tile";
    component.iconClass = "list";
    component.displayName = "name"
    fixture.detectChanges();

    const itemText = fixture.debugElement.query(By.css('.item-text')).nativeElement.textContent.trim();
    expect(itemText).toBe('item');
  });

  it('should emit the selected item when a grid item is clicked', () => {
    component.items = [{ name: 'item', id: '1001', sortOrder: 1}];
    component.gridStyle = "card";
    component.iconClass = "list";
    
    spyOn(component.selectedItemChanged, 'emit');
    fixture.detectChanges();

    const listItem = fixture.debugElement.nativeElement.querySelector('.grid-item.grid-item-card');
    listItem.click();

    expect(component.selectedItemChanged.emit).toHaveBeenCalledWith({ name: 'item', id: '1001', sortOrder: 1});
  });

  it('should render an item as active when it is clicked', () =>{
    component.items = [{ name: 'item', id: '1001'}, { name: 'item b', id: '1002'}];
    component.gridStyle = "card";
    fixture.detectChanges();

    const item = fixture.debugElement.nativeElement.querySelectorAll('.grid-item')[0];
    item.click();
    fixture.detectChanges();

    const activeItems = fixture.debugElement.nativeElement.querySelectorAll('.active');

    expect(activeItems.length).toEqual(1);
    expect(activeItems[0]).toBeTruthy();
  })

  
  it('should render an item as active when it the selectedItemId has been set', () =>{
    component.items = [{ name: 'item', id: '1001'}, { name: 'item b', id: '1002'}];
    component.gridStyle = "card";
    component.selectedItemId ='1001';
    fixture.detectChanges();

    const activeItems = fixture.debugElement.nativeElement.querySelectorAll('.active');

    expect(activeItems.length).toEqual(1);
    expect(activeItems[0]).toBeTruthy();
  })

  it('should NOT render an item as active when the item is no longer selected', () => {
    component.items = [{ name: 'item', id: '1001'}, { name: 'item b', id: '1002'}];
    component.gridStyle = "card";
    component.selectedItemId = '1001'
    fixture.detectChanges();

    component.selectedItemId = '';
    fixture.detectChanges();

    const activeItems = fixture.debugElement.nativeElement.querySelectorAll('.active');

    expect(activeItems.length).toEqual(0);
  });
});
