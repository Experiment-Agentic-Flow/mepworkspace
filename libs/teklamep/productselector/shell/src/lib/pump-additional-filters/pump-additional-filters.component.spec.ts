/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PumpAdditionalFiltersComponent } from './pump-additional-filters.component';

describe('PumpAdditionalFiltersComponent', () => {
  let component: PumpAdditionalFiltersComponent;
  let fixture: ComponentFixture<PumpAdditionalFiltersComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PumpAdditionalFiltersComponent]
    }).compileComponents();
    fixture = TestBed.createComponent(PumpAdditionalFiltersComponent);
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
