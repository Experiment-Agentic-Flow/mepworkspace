import { TestBed } from '@angular/core/testing';

import { WbsGridColumnDefinition } from './wbs-grid-column-definition';

describe('WbsGridConfigService', () => {
  let service: WbsGridColumnDefinition;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WbsGridColumnDefinition);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
