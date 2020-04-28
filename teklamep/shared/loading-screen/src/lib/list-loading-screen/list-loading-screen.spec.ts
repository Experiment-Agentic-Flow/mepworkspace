/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListLoadingScreenComponent } from './list-loading-screen';

describe('LoadingScreenComponent', () => {
  let component: ListLoadingScreenComponent;
  let fixture: ComponentFixture<ListLoadingScreenComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ListLoadingScreenComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ListLoadingScreenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
