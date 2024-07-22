/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Observable, of } from "rxjs";
import { DataInitializerService } from '../../../../../utils/src/lib/sysque-backend/data-initializer.service';
import { ConfigurationLocationPathPickerObject, ConfigurationLocationReturnCodes } from "../../models/configuration-location-return-codes";
import { GetFolderPath, GetFolderSuccess } from "./configuration-location-actions";
import { ConfigurationLocationEffects } from './configuration-location-effects';
import { TestBed } from "@angular/core/testing";
import { provideMockActions } from "@ngrx/effects/testing";
import { provideMockStore } from "@ngrx/store/testing";

describe('ConfigurationLocationEffects', () => {
    let actions$: Observable<any>;
    let effects: ConfigurationLocationEffects;
    const dataInitializerService = <DataInitializerService>{};

    dataInitializerService.GetFolderPath = jest.fn(() => of(new ConfigurationLocationPathPickerObject()));

    beforeEach(() => {
      TestBed.configureTestingModule({
        imports: [],
        providers: [
          ConfigurationLocationEffects,
          provideMockActions(() => actions$),
          { provide: DataInitializerService, use: dataInitializerService },
          provideMockStore(),
        ],
      });
  
      effects = TestBed.inject(ConfigurationLocationEffects);
    });

    it('should get the folder path', () => {
        actions$ = of(GetFolderPath);
        const spy = jest.spyOn(dataInitializerService, 'GetFolderPath');
        effects.GetFolderPath$.subscribe((result) => {
          expect(result).toEqual(GetFolderSuccess({ folderPath: result.folderPath, statusCode: result.statusCode }));
          expect(spy).toHaveBeenCalledTimes(1);
        });
      });
    
});