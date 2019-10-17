import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TwinePersistConfig } from '@hcworkspace/twine-persist';
import { CrudService } from '../../CrudService';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { Observable } from 'rxjs';
import { UnitDto } from 'apps/twineui/src/app/dto/unit-dto';

@Injectable({
  providedIn: 'root'
})
export class UnitsService extends CrudService {

  constructor(http: HttpClient, @Inject(TwinePersistConfigService) public env: TwinePersistConfig) {
    // It's defined in twineui\src\assets\environment.*.js, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // units is from the prefix of controller name, UnitsController
    super(env.costLibraryURI, "units", http);
  }

    // Somehow, UnitItemsEffects doesn't like get<T>
    getUnits(): Observable<UnitDto[]> {
      return this.get<UnitDto[]>();
    }
}