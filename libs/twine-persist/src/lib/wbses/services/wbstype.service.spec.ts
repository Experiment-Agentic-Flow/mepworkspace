import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from "@angular/common/http"

import { WbsTypeService } from './wbstype.service';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';

describe(WbsTypeService.name, () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientModule],
    providers: [{ provide: TwinePersistConfigService, useValue: {costLibraryURI:"http://localhost:49792/costlibraries"}}]
  }));

  it('should be created', () => {
    const service: WbsTypeService = TestBed.get(WbsTypeService);
    expect(service).toBeTruthy();
  });
});
