import { async, TestBed } from '@angular/core/testing';
import { GridViewComponent } from './grid-view.component';
import { ChangeDetectorRef } from '@angular/core';
import { By } from '@angular/platform-browser';
import { MockComponent } from 'ng-mocks';
import { ScrollIntoViewDirective } from '../../directives/scroll-into-view/scroll-into-view.directive';

describe('GridViewComponent >', () => {

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GridViewComponent, MockComponent(ScrollIntoViewDirective) ],
      providers: [ ]
    })
    .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(GridViewComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should not render the grid of items or a title when no items have been specified', () =>{
    const fixture = TestBed.createComponent(GridViewComponent);
    const component = fixture.componentInstance;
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

  it('should display a title', () =>{
    const fixture = TestBed.createComponent(GridViewComponent);
    const component = fixture.componentInstance;
    component.items = [{ name: 'item', id: '1001', sortOrder: 1}];
    component.gridStyle = "card";
    component.iconClass = "list";
    component.title = "Title";

    fixture.detectChanges();

    const listWithTitle = fixture.debugElement.nativeElement.querySelector('.grid-title');
    expect(listWithTitle.textContent.trim()).toBe('Title');
  });

  ['card', 'tile'].forEach((style) => {
    describe(`${style} view >`, () => {
      it(`should display items in the specified style`, () => {
        const fixture = TestBed.createComponent(GridViewComponent);
        const component = fixture.componentInstance;
        component.items = [{ name: 'item', id: '1001', sortOrder: 1}];
        component.gridStyle = style;
    
        fixture.detectChanges();
    
        const gridItem = fixture.debugElement.nativeElement.querySelector(`.grid-item-${style}`);
        expect(gridItem).toBeTruthy();
        expect(gridItem.id).toBe('1001');
      });
  
      it('should display the specified trimble icon', () => {
        const fixture = TestBed.createComponent(GridViewComponent);
        const component = fixture.componentInstance;
        component.items = [{ name: 'item', id: '1001', sortOrder: 1}];
        component.gridStyle = style;
        component.iconClass = "folder";
    
        fixture.detectChanges();
    
        const itemIcon = fixture.debugElement.nativeElement.querySelector('.ticons.ticons-folder');
        expect(itemIcon).toBeTruthy();
      });
    
      it('should display a placeholder icon when none has been specified', () => {
        const fixture = TestBed.createComponent(GridViewComponent);
        const component = fixture.componentInstance;
        component.items = [{ name: 'item', id: '1001', sortOrder: 1}];
        component.gridStyle = style;
    
        fixture.detectChanges();
    
        const itemIcon = fixture.debugElement.nativeElement.querySelector('.ticons.ticons-placeholder');
        expect(itemIcon).toBeTruthy();
      });
    
      it('should display a description using the display name', () => {
        const fixture = TestBed.createComponent(GridViewComponent);
        const component = fixture.componentInstance;
        component.items = [{ name: 'item', id: '1001', sortOrder: 1}];
        component.gridStyle = style;
        component.displayName = "name"
        fixture.detectChanges();
    
        const itemText = fixture.debugElement.query(By.css('.item-text')).nativeElement.textContent.trim();
        expect(itemText).toBe('item');
      });
    
      it('should emit the item data when the grid item is clicked', () => {
        const fixture = TestBed.createComponent(GridViewComponent);
        const component = fixture.componentInstance;
        component.items = [{ name: 'item', id: '1001', sortOrder: 1}];
        component.gridStyle = style
        
        spyOn(component.selectedItemChanged, 'emit');
        fixture.detectChanges();
    
        const gridItem = fixture.debugElement.nativeElement.querySelector(`.grid-item.grid-item-${style}`);
        gridItem.click();
    
        expect(component.selectedItemChanged.emit).toHaveBeenCalledWith({ name: 'item', id: '1001', sortOrder: 1});
      });
    });
  });

  describe('active item', () => {
    it('should render an item as active when the grid item is clicked', () =>{
      const fixture = TestBed.createComponent(GridViewComponent);
      const component = fixture.componentInstance;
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
  
    it('should render an item as active when the selectedItemId matches the grid item', () =>{
      const fixture = TestBed.createComponent(GridViewComponent);
      const component = fixture.componentInstance;
      component.items = [{ name: 'item', id: '1001'}, { name: 'item b', id: '1002'}];
      component.gridStyle = "card";
      component.selectedItemId ='1001';
      fixture.detectChanges();
  
      const activeItems = fixture.debugElement.nativeElement.querySelectorAll('.active');
  
      expect(activeItems.length).toEqual(1);
    })
  
    it('should NOT render an item as active when the selected id does not match the grid item', () => {
      const fixture = TestBed.createComponent(GridViewComponent);
      const component = fixture.componentInstance;
      component.items = [{ name: 'item', id: '1001'}, { name: 'item b', id: '1002'}];
      component.gridStyle = "card";
      component.selectedItemId = '1001'
      fixture.detectChanges();
  
      component.selectedItemId = '';
      // onPush requires the calling of detectChanges on the componentRef's change detector. fixture.detectChanges() does not work after the inital call.
      // https://github.com/angular/angular/issues/12313
      const cd: ChangeDetectorRef = fixture.componentRef.injector.get(ChangeDetectorRef); 
      cd.detectChanges(); 
  
      const activeItems = fixture.debugElement.nativeElement.querySelectorAll('.active');
  
      expect(activeItems.length).toEqual(0);
    });

    it('should scroll the active item into view by default', () =>{
      const fixture = TestBed.createComponent(GridViewComponent);
      const component = fixture.componentInstance;
      component.gridStyle = "card";
      component.items = [{ name: 'item', id: '1001'}, { name: 'item b', id: '1002'}];
      component.selectedItemId ='1001';
      fixture.detectChanges();
  
      const itemScrollDirective = fixture.debugElement.queryAll(By.directive(ScrollIntoViewDirective))[0].injector.get(ScrollIntoViewDirective);
      expect(itemScrollDirective.isActive).toBeTruthy();
    })

    it('should NOT scroll the active item into view when the option is disabled', () =>{
      const fixture = TestBed.createComponent(GridViewComponent);
      const component = fixture.componentInstance;
      component.gridStyle = "card";
      component.items = [{ name: 'item', id: '1001'}, { name: 'item b', id: '1002'}];
      component.selectedItemId ='1001';
      component.scrollToSelectedElement = false;
      fixture.detectChanges();
  
      const itemScrollDirective = fixture.debugElement.queryAll(By.directive(ScrollIntoViewDirective))[0].injector.get(ScrollIntoViewDirective);
      expect(itemScrollDirective.isActive).toBeFalsy();
    })
  });
});
