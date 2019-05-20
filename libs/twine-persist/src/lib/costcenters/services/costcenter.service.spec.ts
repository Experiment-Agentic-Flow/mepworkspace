import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from "@angular/common/http"

import { CostCenterService } from './costcenter.service';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';

describe(CostCenterService.name, () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientModule],
    providers: [{ provide: TwinePersistConfigService, useValue: {costLibraryURI:"http://localhost:49792/costlibraries"}}]
  }));

  it('should be created', () => {
    const service: CostCenterService = TestBed.get(CostCenterService);
    expect(service).toBeTruthy();
  });
});
