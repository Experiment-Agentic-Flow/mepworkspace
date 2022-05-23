import { TestBed } from '@angular/core/testing';

import { AssemblyPriceLaborGridColumnDefinition } from './assembly-price-labor-grid-column-definition';

describe('AssemblyPriceLaborGridColumnDefinition', () => {
  let service: AssemblyPriceLaborGridColumnDefinition;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AssemblyPriceLaborGridColumnDefinition);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
