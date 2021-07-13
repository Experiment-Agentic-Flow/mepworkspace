import { TestBed } from '@angular/core/testing';
import { SharedSettingsStateService } from './shared-settings-state.service';
import { SharedSettingsFacade } from '@hcworkspace/shared/settings/data-access';
import { SymbolPointsFacade } from '@hcworkspace/shared/symbol-points/data-access';
import { of } from 'rxjs';
import { hot } from '@nrwl/angular/testing';
describe('SharedSettingsStateService', () => {
  const sharedSettingsFacadeStub = {
    selectedSymbolPointIds$: of(),
    loadSelectedSymbolPointIds(){},
    saveSelectedSymbolPointIds(){}
  }
  
  const symbolpointsFacadeStub = {
    allSymbolPoints$: of(),
    loadSymbolPointIDs(){},
  }
  
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedSettingsStateService,
        { provide: SharedSettingsFacade, useFactory: () => sharedSettingsFacadeStub },
        { provide: SymbolPointsFacade, useFactory: () => symbolpointsFacadeStub }
      ]
    });
  });

  fdescribe('allSymbolPoints$', () => {
    it('should provide allSymbolPoints$ value based on symbol points load', () => {
      const symbolPoints = [{id: '1', name: 'primary', tags: '', url: '', fileType: 'svg'}];
      const symbolPointsFacadeStub = TestBed.inject(SymbolPointsFacade) as SymbolPointsFacade;
      symbolPointsFacadeStub.allSymbolPoints$ = hot('a', { a: { symbolPoints: symbolPoints } });
      const subject = TestBed.inject(SharedSettingsStateService);
      expect(subject.allSymbolPoints$).toBeObservable(hot('a', { a: symbolPoints }));
    })
  });

  fdescribe('selectedSymbolPointIds$', () => {
    it('should provide selectedSymbolPointIds$ value based on symbol points load', () => {
      const selectedSymbolPointIDs = ['1','2'];
      const sharedSettingsFacadeStub = TestBed.inject(SharedSettingsFacade) as SharedSettingsFacade;
      sharedSettingsFacadeStub.selectedSymbolPointIds$ = hot('a', { a: { selectedSymbolPointIDs: selectedSymbolPointIDs } });
      const subject = TestBed.inject(SharedSettingsStateService);
      expect(subject.selectedSymbolPointIds$).toBeObservable(hot('a', { a: selectedSymbolPointIDs }));
    })
  });
  
  fit('should call loadSymbolPointIDs on loadAllSymbolPoints()', () => {
    const symbolPointsFacadeStub = TestBed.inject(SymbolPointsFacade) as SymbolPointsFacade;
    const service: SharedSettingsStateService  = TestBed.inject(SharedSettingsStateService)
    spyOn(symbolPointsFacadeStub, 'loadSymbolPointIDs').and.callThrough();
    service.loadAllSymbolPoints();
    expect(symbolPointsFacadeStub.loadSymbolPointIDs).toHaveBeenCalled();
  });

  fit('should call loadSelectedSymbolPointIds on loadSelectedSymbolPointIds()', () => {
    const sharedSettingsFacadeStub = TestBed.inject(SharedSettingsFacade) as SharedSettingsFacade;
    const service: SharedSettingsStateService  = TestBed.inject(SharedSettingsStateService)
    spyOn(sharedSettingsFacadeStub, 'loadSelectedSymbolPointIds').and.callThrough();
    service.loadSelectedSymbolPointIds();
    expect(sharedSettingsFacadeStub.loadSelectedSymbolPointIds).toHaveBeenCalled();
  });

  fit('should call saveSelectedSymbolPointIds on updateSelectedSymbolPointIds()', () => {
    const sharedSettingsFacadeStub = TestBed.inject(SharedSettingsFacade) as SharedSettingsFacade;
    const service: SharedSettingsStateService  = TestBed.inject(SharedSettingsStateService)
    spyOn(sharedSettingsFacadeStub, 'saveSelectedSymbolPointIds').and.callThrough();
    const selectedIDs = ['1', '2'];
    service.updateSelectedSymbolPointIds(selectedIDs);
    expect(sharedSettingsFacadeStub.saveSelectedSymbolPointIds).toHaveBeenCalled();
  });

});