/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { ButtonComponent } from './button.component';

describe('ButtonComponent', () => {
  let component: ButtonComponent;
  let fixture: ComponentFixture<ButtonComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ButtonComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('test onClick', () => {
    component.label = 'testLabel';
    const testMessage = 'testLabel button was pressed';

    spyOn((component as any).clicked, 'emit');

    component.onClick();

    expect((component as any).clicked.emit).toHaveBeenCalledWith(testMessage);
    expect((component as any).clicked.emit).toHaveBeenCalledTimes(1);
  });
});
