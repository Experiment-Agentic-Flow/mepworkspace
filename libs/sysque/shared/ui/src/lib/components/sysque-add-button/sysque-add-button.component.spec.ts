/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueAddButtonComponent } from './sysque-add-button.component';

describe('SysqueAddButtonComponent', () => {
  let component: SysqueAddButtonComponent;
  let fixture: ComponentFixture<SysqueAddButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueAddButtonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SysqueAddButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit the addButtonClick event when the add button is clicked', () => {
    jest.spyOn(component.addButtonClick, 'emit');

    component.onAddClick();

    expect(component.addButtonClick.emit).toHaveBeenCalled();
  });
});
