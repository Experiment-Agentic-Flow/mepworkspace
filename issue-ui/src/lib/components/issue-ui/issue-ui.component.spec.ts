/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IssueUiComponent } from './issue-ui.component';

describe('IssueUiComponent', () => {
  let component: IssueUiComponent;
  let fixture: ComponentFixture<IssueUiComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ IssueUiComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IssueUiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
