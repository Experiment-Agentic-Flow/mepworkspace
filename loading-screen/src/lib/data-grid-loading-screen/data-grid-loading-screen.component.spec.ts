/*
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DataGridLoadingScreenComponent } from './data-grid-loading-screen.component';

describe('InfiniteScrollListLoadingScreenComponent', () => {
  let component: DataGridLoadingScreenComponent;
  let fixture: ComponentFixture<DataGridLoadingScreenComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [DataGridLoadingScreenComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DataGridLoadingScreenComponent);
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
