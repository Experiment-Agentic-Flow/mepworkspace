import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemListComponent } from './item-list.component';

describe('ItemListComponent', () => {
  let component: ItemListComponent;
  let fixture: ComponentFixture<ItemListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ItemListComponent]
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

  it('should not render a list or title when no items specified', () =>{
    component.items = null;
    component.listStyle = "card";
    component.cssClass = "list";
    component.title = "Takeoff Lists";

    fixture.detectChanges();

    const listContainer = fixture.debugElement.nativeElement.querySelector('.list-container');
    const listHeading = fixture.debugElement.nativeElement.querySelector('.list-title');
    expect(listContainer).toBeFalsy();
    expect(listHeading).toBeFalsy();
  });

  it('should display a title when supplied', () =>{
    component.items = [{ name: 'item', id: '1001', sortOrder: 1}];
    component.listStyle = "card";
    component.cssClass = "list";
    component.title = "Takeoff Lists";

    fixture.detectChanges();

    const listWithTitle = fixture.debugElement.nativeElement.querySelector('.list-title');
    expect(listWithTitle.textContent.trim()).toBe('Takeoff Lists');
  });

  it('should display a item list with card view with a list icon', () => {
    component.items = [{ name: 'item', id: '1001', sortOrder: 1}];
    component.listStyle = "card";
    component.cssClass = "list";
    component.title = "Takeoff Lists";

    fixture.detectChanges();

    const listItem = fixture.debugElement.nativeElement.querySelector('.card-item');
    expect(listItem).toBeTruthy();
    expect(listItem.id).toBe('1001');

    const listItemIcon = fixture.debugElement.nativeElement.querySelector('.ticons.ticons-list');
    expect(listItemIcon).toBeTruthy();
  });

  it('should display a item list with card view with a folder icon', () => {
    component.items = [{ name: 'item', id: '1001', sortOrder: 1}];
    component.listStyle = "card";
    component.cssClass = "folder";
    component.title = "Takeoff Lists";

    fixture.detectChanges();

    const listItem = fixture.debugElement.nativeElement.querySelector('.card-item');
    expect(listItem).toBeTruthy();
    expect(listItem.id).toBe('1001');

    const listItemIcon = fixture.debugElement.nativeElement.querySelector('.ticons.ticons-folder');
    expect(listItemIcon).toBeTruthy();
  });

  it('should display a item list with tile view with a list icon', () => {
    component.items = [{ name: 'item', id: '1001', sortOrder: 1}];
    component.listStyle = "tile";
    component.cssClass = "list";
    component.title = "Takeoff Lists";

    fixture.detectChanges();

    const listItem = fixture.debugElement.nativeElement.querySelector('.tile-item');
    expect(listItem).toBeTruthy();
    expect(listItem.id).toBe('1001');

    const listItemIcon = fixture.debugElement.nativeElement.querySelector('.tile-item-image>.tile-item-image-container>.list-icon');
    expect(listItemIcon).toBeTruthy();
  });

  it('should emit the setActiveElement event when an item is selected', () => {
    component.items = [{ name: 'item', id: '1001', sortOrder: 1}];
    component.listStyle = "card";
    component.cssClass = "list";
    component.title = "Takeoff Lists";

    fixture.detectChanges();

    const listItem = fixture.debugElement.nativeElement.querySelector('.card-item');
    spyOn(component.setActiveElement, 'emit');
    listItem.click();

    expect(component.setActiveElement.emit).toHaveBeenCalled();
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
