/*
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DataGridLoadingScreenComponent } from './data-grid-loading-screen.component';
import { SharedUtilsPipesVirtualArrayModule } from '@contentselectorworkspacenew/shared/utils/pipes/virtual-array';

describe('InfiniteScrollListLoadingScreenComponent', () => {
  let component: DataGridLoadingScreenComponent;
  let fixture: ComponentFixture<DataGridLoadingScreenComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [DataGridLoadingScreenComponent],
      imports: [SharedUtilsPipesVirtualArrayModule]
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
