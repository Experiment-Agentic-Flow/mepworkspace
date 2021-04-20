import { TestBed } from '@angular/core/testing';
import { FilterOptions } from '../models/filter-options';
import { RequestOptions } from '../models/request-options';

import { DirectCostsLoadService } from './direct-costs-load.service';
import { DirectCostsService } from './direct-costs.service';

describe('DirectCostLoadService', () => {
  let service: DirectCostsLoadService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DirectCostsLoadService);
  });

  it('should be created', () => {
    const service: DirectCostsLoadService = TestBed.inject(DirectCostsLoadService);
    expect(service).toBeTruthy();
  });

  it('should get the load function for the direct costs grid', () => {
    const service: DirectCostsLoadService = TestBed.inject(DirectCostsLoadService);

    expect(service.getLoadFunction()).toEqual(undefined);
  });
});
