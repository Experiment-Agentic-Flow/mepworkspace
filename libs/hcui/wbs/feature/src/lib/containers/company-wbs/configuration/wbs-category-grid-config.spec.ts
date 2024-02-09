import { TestBed } from '@angular/core/testing';

import { WbsCategoryGridConfig } from './wbs-category-grid-config';

describe('WbsCategoryGridConfig', () => {
  let service: WbsCategoryGridConfig;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WbsCategoryGridConfig);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
