import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SysqueOptionsLineComponent } from './sysque-options-line.component';

describe('SysqueOptionsLineComponent', () => {
  let component: SysqueOptionsLineComponent;
  let fixture: ComponentFixture<SysqueOptionsLineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SysqueOptionsLineComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueOptionsLineComponent);
    component = fixture.componentInstance;
  });

  it('should create items from title and content arrays', () => {
    component.title = ['title1', 'title2'];
    component.content = ['content1', 'content2'];
    component.ngOnInit();
    expect(component.items.length).toBe(2);
  });

  it('should create an item from a single title and content', () => {
    component.title = 'title';
    component.content = 'content';
    component.ngOnInit();
    expect(component.items.length).toBe(1);
    expect(component.items[0]).toEqual({title: 'title', content: 'content', expanded: false, enabled: false});
  });

  it('should not expand a disabled item', () => {
    const item = { enabled: false, expanded: true };
    component.expandedItem = item;
    component.toggleItem(item);
    expect(item.expanded).toBeFalsy();
  });

  it('should collapse the currently expanded item', () => {
    const item1 = { enabled: true, expanded: true };
    const item2 = { enabled: true, expanded: false };
    component.expandedItem = item1;
    component.toggleItem(item2);
    expect(item1.expanded).toBeFalsy();
    expect(item2.expanded).toBeTruthy();
    expect(component.expandedItem).toEqual(item2);
  });

  it('should collapse the item if it is the currently expanded item', () => {
    const item = { enabled: true, expanded: true };
    component.expandedItem = item;
    component.toggleItem(item);
    expect(item.expanded).toBeFalsy();
    expect(component.expandedItem).toBeNull();
  });

  it('should expand the item if it is not the currently expanded item', () => {
    const item = { enabled: true, expanded: false };
    component.expandedItem = null;
    component.toggleItem(item);
    expect(item.expanded).toBeTruthy();
    expect(component.expandedItem).toEqual(item);
  });

  it('should emit itemToggled event when an item is toggled', () => {
    spyOn(component.itemToggled, 'emit');
    const item = { enabled: true, expanded: false };
    component.toggleItem(item);
    expect(component.itemToggled.emit).toHaveBeenCalledWith(item);
  });
});