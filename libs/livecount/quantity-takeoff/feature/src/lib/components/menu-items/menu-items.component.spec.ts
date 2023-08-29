import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MenuItemsComponent } from './menu-items.component';

describe('MenuItemsComponent', () => {
  let component: MenuItemsComponent;
  let fixture: ComponentFixture<MenuItemsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MenuItemsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MenuItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('should set menuItemsShown to true', () => {
    component.onSubmenuShown();
    expect(component.menuItemsShown).toBeTrue();
  });
  it('should set menuItemsShown to false', () => {
    component.onSubmenuHidden();
    expect(component.menuItemsShown).toBeFalse();
  });
  it('onItemClick', () => {
    component.onItemClick({});
  });
});
