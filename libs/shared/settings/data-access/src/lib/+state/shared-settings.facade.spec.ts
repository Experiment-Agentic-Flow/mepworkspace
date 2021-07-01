import { TestBed } from '@angular/core/testing';

import {sharedSettingsQuery} from '@hcworkspace/shared/settings/data-access';
import {Store} from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import {EMPTY, of} from 'rxjs';
import * as sharedSettingsActions from './shared-settings.actions';
import { SharedSettingsFacade } from './shared-settings.facade';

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

  describe('isScalesLoading$', () => {
    it('should return the isScalesLoading$', () => {
      const isLoading = false;
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === sharedSettingsQuery.isScalesLoading) {
          return of(false);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(SharedSettingsFacade);
      const emits = [];
      subject.isScalesLoading$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(isLoading);
    });
  });

  describe('allScales$', () => {
    it('should return the allScales$', () => {
      const scales = [{name: 'scale1'},{name: 'scale2'}];

      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === sharedSettingsQuery.allScales) {
          return of(scales);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(SharedSettingsFacade);
      const emits = [];
      subject.allScales$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(scales);
    });
  });

  describe('allScaleCategories$', () => {
    it('should return the allScaleCategories$', () => {
      const categories = ['cat-1','cat-2'];

      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === sharedSettingsQuery.allScaleCategories) {
          return of(categories);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(SharedSettingsFacade);
      const emits = [];
      subject.allScaleCategories$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(categories);
    });
  });

  it('loadScalesSettings should dispatch the action loadAllScales', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');
    const action = sharedSettingsActions.loadAllScales();
    const subject = TestBed.inject(SharedSettingsFacade);
    subject.loadScalesSettings();
    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('loadUserSettings should dispatch the action LoadUserSettings', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');
    const action = sharedSettingsActions.LoadUserSettings();
    const subject = TestBed.inject(SharedSettingsFacade);
    subject.loadUserSettings();
    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('should dispatch a SaveUserSettings action', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(SharedSettingsFacade);

    subject.saveUserSettings({ canvasSettings: null });

    expect(mockStore.dispatch).toHaveBeenCalledWith(sharedSettingsActions.SaveUserSettings({ payload:{canvasSettings: null}  }));
  });
});
