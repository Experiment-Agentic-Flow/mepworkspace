/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { DataGridLoadingScreenComponent } from './data-grid-loading-screen.component';
import { TeklamepSharedUtilsPipesVirtualArrayModule } from '@hcworkspace/teklamep/shared/utils/pipes/virtual-array';

describe('DataGridLoadingScreenComponent', () => {
  let component: DataGridLoadingScreenComponent;
  let fixture: ComponentFixture<DataGridLoadingScreenComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [DataGridLoadingScreenComponent],
      imports: [TeklamepSharedUtilsPipesVirtualArrayModule]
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
