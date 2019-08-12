/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { OkCancelButtonsComponent } from './ok-cancel-buttons.component';
import { DxButtonModule } from 'devextreme-angular/ui/button';

describe('OkCancelButtonsComponent', () => {
  let component: OkCancelButtonsComponent;
  let fixture: ComponentFixture<OkCancelButtonsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [OkCancelButtonsComponent],
      imports: [DxButtonModule]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OkCancelButtonsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
