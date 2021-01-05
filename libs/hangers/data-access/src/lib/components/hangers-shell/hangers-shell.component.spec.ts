/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { HangersShellComponent } from './hangers-shell.component';

describe('HangersShellComponent', () => {
  let component: HangersShellComponent;
  let fixture: ComponentFixture<HangersShellComponent>;

  beforeEach(async(() => {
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
