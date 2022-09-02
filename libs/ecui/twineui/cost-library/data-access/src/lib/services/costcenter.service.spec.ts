import { TestBed } from '@angular/core/testing';

import { CostCenterService } from './costcenter.service';
import { CostLibraryConfig } from '../config/cost-library.config';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe(CostCenterService.name, () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientTestingModule],
    providers: [{ provide: CostLibraryConfig, useValue: {costLibraryURI:"http://localhost:49792/costlibraries"}}]
  }));

  it('should be created', () => {
    const service: CostCenterService = TestBed.inject(CostCenterService);
    expect(service).toBeTruthy();
  });
});
