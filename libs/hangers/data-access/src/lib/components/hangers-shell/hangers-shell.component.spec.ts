/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { HangersShellComponent } from './hangers-shell.component';

describe('HangersShellComponent', () => {
  let component: HangersShellComponent;
  let fixture: ComponentFixture<HangersShellComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [HangersShellComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(HangersShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
