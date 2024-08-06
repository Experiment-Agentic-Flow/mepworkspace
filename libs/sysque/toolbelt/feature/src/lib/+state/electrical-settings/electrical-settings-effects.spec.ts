/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Observable, of } from "rxjs";
import { TestBed } from "@angular/core/testing";
import { provideMockActions } from "@ngrx/effects/testing";
import { provideMockStore } from "@ngrx/store/testing";
import { ElectricalSettingsEffects } from './electrical-settings-effects';
import { ApplyPreferences, ApplyPreferencesSuccess, GetElectricalShortcutsModifiersInformation, GetElectricalShortcutsModifiersInformationSuccess, GetElectricalSystemsInformation, GetElectricalSystemsInformationSuccess, GetInvalidShortcuts, GetInvalidShortcutsSuccess } from "./electrical-settings-actions";
import { ElectricalSettingsInformation } from "../../models/electrical-settings-information";
import { BackendService } from "../../../../../utils/src/lib/sysque-backend/backend.service";

describe('ElectricalSettingsEffects', () => {
  let actions$: Observable<any>;
  let effects: ElectricalSettingsEffects;
  const backendService = <BackendService>{};

  backendService.getElectricalSystemsInformation = jest.fn();
  backendService.getElectricalShortcutsModifiersInformation = jest.fn();
  backendService.onApplyClick = jest.fn();
  backendService.onApplyPreferencesClick = jest.fn();

  beforeEach(() => {
    if (!(window as any).DotNetRequest) {
      (window as any).DotNetRequest = function (message: any) {
        console.log('Mock DotNetRequest handler called with message:', message);
      };
    }
    
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ElectricalSettingsEffects,
        provideMockActions(() => actions$),
        { provide: BackendService, use: backendService },
        provideMockStore(),
      ],
    });

    effects = TestBed.inject(ElectricalSettingsEffects);
  });

  it('should get the electrical systems information', () => {
    const electricalInfo = new ElectricalSettingsInformation;
    electricalInfo.alternateDescription = 'IFN';
    electricalInfo.rotationAngle = '30';
    electricalInfo.tooltips = true;
    actions$ = of(GetElectricalSystemsInformation);
    const spy = jest.spyOn(backendService, 'getElectricalSystemsInformation').mockReturnValue(of({ result: electricalInfo }));
    effects.GetElectricalSystemsInformation$.subscribe((result) => {
      expect(result).toEqual(GetElectricalSystemsInformationSuccess({ electricalInformation: result.electricalInformation }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should get the electrical systems information', () => {
    actions$ = of(GetElectricalShortcutsModifiersInformation);
    const spy = jest.spyOn(backendService, 'getElectricalShortcutsModifiersInformation');
    effects.GetElectricalShortcutsModifiersInformation$.subscribe((result) => {
      expect(result).toEqual(GetElectricalShortcutsModifiersInformationSuccess({ shortcuts: result.shortcuts }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should get the invalid electrical shortcuts', () => {
    actions$ = of(GetInvalidShortcuts);
    const spy = jest.spyOn(backendService, 'getElectricalShortcutsModifiersInformation');
    effects.GetInvalidShortcuts$.subscribe((result) => {
      expect(result).toEqual(GetInvalidShortcutsSuccess({ invalidShortcuts: result.invalidShortcuts }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should get the result from apply preferences', () => {
    actions$ = of(ApplyPreferences);
    const spy = jest.spyOn(backendService, 'onApplyPreferencesClick');
    effects.ApplyPreferences$.subscribe((result) => {
      expect(result).toEqual(ApplyPreferencesSuccess());
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });
});