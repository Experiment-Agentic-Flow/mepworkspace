/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NavbarSelectorComponent } from './navbar-selector.component';

describe('NavbarSelectorComponent', () => {
  let component: NavbarSelectorComponent;
  let fixture: ComponentFixture<NavbarSelectorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NavbarSelectorComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NavbarSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit on selection', () => {
    const index = 1;

    spyOn(component.selectedItem, 'emit');
    component.selectedIndex(index);

    expect(component.selectedItem.emit).toHaveBeenCalledWith(index);
  });
});
