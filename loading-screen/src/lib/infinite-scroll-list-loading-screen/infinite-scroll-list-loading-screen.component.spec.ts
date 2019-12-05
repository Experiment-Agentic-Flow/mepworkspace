/*
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { InfiniteScrollListLoadingScreenComponent } from './infinite-scroll-list-loading-screen.component';

describe('InfiniteScrollListLoadingScreenComponent', () => {
  let component: InfiniteScrollListLoadingScreenComponent;
  let fixture: ComponentFixture<InfiniteScrollListLoadingScreenComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [InfiniteScrollListLoadingScreenComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(InfiniteScrollListLoadingScreenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
