/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { ListViewDirective } from './app-list-view.directive';

describe('ListViewDirective', () => {
  let listDirective: ListViewDirective;
  beforeEach(() => {
    TestBed.configureTestingModule({
      
      providers: [ListViewDirective]
    });

    listDirective = TestBed.get(ListViewDirective);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(listDirective).toBeTruthy();
  });
});
