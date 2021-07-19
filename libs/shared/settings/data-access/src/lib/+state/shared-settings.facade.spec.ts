import { TestBed } from '@angular/core/testing';
import {Store} from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { EMPTY } from 'rxjs/internal/observable/empty';
import { of } from 'rxjs/internal/observable/of';
import * as sharedSettingsActions from './shared-settings.actions';
import { SharedSettingsFacade } from './shared-settings.facade';
import { sharedSettingsQuery } from './shared-settings.selectors'; 
describe('SharedSettingsDataAccessFacade', () => {

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SharedSettingsFacade, provideMockStore()],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedSettingsFacade);
    expect(subject).toBeTruthy();
  });

  it('loadUserAppSettings should dispatch the action LoadUserAppSettings', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');
    const action = sharedSettingsActions.LoadUserAppSettings();
    const subject = TestBed.inject(SharedSettingsFacade);
    subject.loadUserAppSettings();
    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('should dispatch a SaveUserAppSettings action', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(SharedSettingsFacade);

    subject.saveUserAppSettings({ canvasSettings: null });

    expect(mockStore.dispatch).toHaveBeenCalledWith(sharedSettingsActions.SaveUserAppSettings({ payload:{canvasSettings: null}  }));
  });

  describe('selectedSymbolPointIds$', () => {
    it('should return the selectedSymbolPointIds$', () => {
      const selectedSymbolPointIds = ['1','2'];
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if(selector == sharedSettingsQuery.getSelectedSymbolPointIds){
          return of(selectedSymbolPointIds);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(SharedSettingsFacade);
      const emits = [];
      subject.selectedSymbolPointIds$.subscribe(result => emits.push(result));

      expect(emits[0]).toEqual(selectedSymbolPointIds);
    });
  });

  describe('updatedSymbolPointIds$', () => {
    it('should return the updatedSymbolPointIds$', () => {
      const updatedSymbolPointIds = ['1','2'];
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if(selector == sharedSettingsQuery.updatedSymbolPointIds){
          return of(updatedSymbolPointIds);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(SharedSettingsFacade);
      const emits = [];
      subject.updatedSymbolPointIds$.subscribe(result => emits.push(result));
      expect(emits[0]).toEqual(updatedSymbolPointIds);
    });
  });

  it('loadSelectedSymbolPointIds should dispatch the action LoadSelectedSymbolPointIds', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');
    const action = sharedSettingsActions.LoadSelectedSymbolPointIds();
    const subject = TestBed.inject(SharedSettingsFacade);
    subject.loadSelectedSymbolPointIds();
    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('saveSelectedSymbolPointIds should dispatch the action LoadUpdatedSymbolPointIds', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');
    const selectedSymbolIDs = ['1', '2'];
    const action = sharedSettingsActions.LoadUpdatedSymbolPointIds({payload: selectedSymbolIDs});
    const subject = TestBed.inject(SharedSettingsFacade);
    subject.saveSelectedSymbolPointIds(selectedSymbolIDs);
    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });
});
