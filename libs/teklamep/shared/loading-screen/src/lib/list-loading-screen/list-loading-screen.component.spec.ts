/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { ListLoadingScreenComponent } from './list-loading-screen.component';

describe('ListLoadingScreenComponent', () => {
  let component: ListLoadingScreenComponent;
  let fixture: ComponentFixture<ListLoadingScreenComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ListLoadingScreenComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ListLoadingScreenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
