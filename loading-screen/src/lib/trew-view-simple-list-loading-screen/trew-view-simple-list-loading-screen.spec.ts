/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TreeViewListLoadingScreenComponent } from './trew-view-simple-list-loading-screen';

describe('LoadingScreenComponent', () => {
  let component: TreeViewListLoadingScreenComponent;
  let fixture: ComponentFixture<TreeViewListLoadingScreenComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TreeViewListLoadingScreenComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TreeViewListLoadingScreenComponent);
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
