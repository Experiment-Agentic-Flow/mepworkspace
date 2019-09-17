/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { TreeViewDirective } from './app-tree-view.directive';

describe('TreeViewDirective', () => {
  let listDirective: TreeViewDirective;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TreeViewDirective]
    });

    listDirective = TestBed.get(TreeViewDirective);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(listDirective).toBeTruthy();
  });
});
