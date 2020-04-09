import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffListsContentComponent } from './takeoff-lists.component';
import { By } from '@angular/platform-browser';

describe('TakeoffListsComponent', () => {
  let component: TakeoffListsContentComponent;
  let fixture: ComponentFixture<TakeoffListsContentComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TakeoffListsContentComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffListsContentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the specified trimble icon', () => {
    component.items = [ { name: 'item'}];
    component.icon = 'ticons-list';
    fixture.detectChanges();
    const iconElement = fixture.debugElement.query(By.css('.ticons-list')).nativeElement
    expect(iconElement).toBeDefined()
  });

  it('should display the specifed display property for the provided list of items', () => {
    component.items = [ { name: 'item a'}, { name: 'item b'}];
    component.displayProperty = 'name'
    fixture.detectChanges();
    const displayedItems = fixture.debugElement.queryAll(By.css('.item-text')).map(e => e.nativeElement.textContent);
    expect(displayedItems.includes('item a')).toBeTruthy();
    expect(displayedItems.includes('item b')).toBeTruthy();
  });
});
