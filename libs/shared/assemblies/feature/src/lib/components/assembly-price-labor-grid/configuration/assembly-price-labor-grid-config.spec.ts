import { TestBed } from '@angular/core/testing';

import { AssemblyPriceLaborGridConfig } from './assembly-price-labor-grid-config';

describe('AssemblyPriceLaborGridConfig', () => {
  let service: AssemblyPriceLaborGridConfig;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AssemblyPriceLaborGridConfig);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
