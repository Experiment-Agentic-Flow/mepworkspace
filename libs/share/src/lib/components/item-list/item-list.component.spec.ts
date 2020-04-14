import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemListComponent } from './item-list.component';
import { By } from '@angular/platform-browser';
import { MockComponent } from 'ng-mocks';
import { ItemListCardComponent } from './list-card/list-card.component';

describe('ItemListComponent', () => {
  let component: ItemListComponent;
  let fixture: ComponentFixture<ItemListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ItemListComponent, MockComponent(ItemListCardComponent)]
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

  it('should provide the card view a placeholder icon when no icon was specified', () => {
    component.items = [ { name: 'item'}];
    fixture.detectChanges();
    const listCard = fixture.debugElement.query(By.directive(ItemListCardComponent)).injector.get(ItemListCardComponent); 

    expect(listCard.icon).toEqual('ticons-image_outline');
  });

  it('should provide the card view with a trimble list icon when icon was specified as list', () => {
    component.items = [ { name: 'item'}];
    component.icon = 'list';
    fixture.detectChanges();
    const listCard = fixture.debugElement.query(By.directive(ItemListCardComponent)).injector.get(ItemListCardComponent);

    expect(listCard.icon).toEqual('ticons-list');
  });

  it('should provide the card view with text of the item using the specifed display property', () => {
    component.items = [ { name: 'item a'}, { name: 'item b'}];
    component.displayProperty = 'name'
    fixture.detectChanges();
    const listCards = fixture.debugElement.queryAll(By.directive(ItemListCardComponent)).map(x => x.injector.get(ItemListCardComponent));
    
    expect(listCards[0].text).toEqual('item a');
    expect(listCards[1].text).toEqual('item b');
  });
});
