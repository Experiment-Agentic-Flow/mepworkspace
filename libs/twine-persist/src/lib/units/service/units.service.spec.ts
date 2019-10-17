import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from "@angular/common/http"
import { UnitsService } from './units.service';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';


describe(UnitsService.name, () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientModule],
    providers: [{ provide: TwinePersistConfigService, useValue: {costLibraryURI:"http://localhost:49792/costlibraries"}}]
  }));

  it('should be created', () => {
    const service: UnitsService = TestBed.get(UnitsService);
    expect(service).toBeTruthy();
  });
});
