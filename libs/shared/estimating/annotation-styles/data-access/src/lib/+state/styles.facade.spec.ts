import { ApplicationRef, signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import * as StylesActions from './styles.actions';
import { StylesFacade } from './styles.facade';
import { initialState, STYLES_FEATURE_KEY } from './styles.reducer';
import { stylesQuery } from './styles.selectors';

describe('StylesFacade', () => {
  let licenseApi: LicenseApi;
  let applicationSettingsApi: ApplicationSettingsApi;
  let userSettingsApi: UserSettingsApi;
  let licenseAccountIdSignal: WritableSignal<string>;
  let regionSignal: WritableSignal<Region>;

  beforeEach(() => {
    licenseAccountIdSignal = signal<string>(null);
    regionSignal = signal<Region>(null);

    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      region: regionSignal,
    });

    licenseApi = MockService(LicenseApi, {
      licenseAccountId: licenseAccountIdSignal,
    });

    userSettingsApi = MockService(UserSettingsApi, {
      get userSettings() {
        return signal({});
      },
      get loadedPromise() {
        return Promise.resolve();
      },
      updateUserSettings: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        StylesFacade,
        provideMockStore({ initialState: { [STYLES_FEATURE_KEY]: initialState } }),
        { provide: ApplicationSettingsApi, useValue: applicationSettingsApi },
        { provide: LicenseApi, useValue: licenseApi },
        { provide: UserSettingsApi, useValue: userSettingsApi },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('companyStyles$ should return the company styles data', () => {
    const companyStyles = {
      id: 132556,
      name: 'CUSTOM RANK',
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: 'Solid',
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
    };
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'select').mockImplementation((selector) => {
      if (selector === (stylesQuery.getCompanyStyles as any)) {
        return of(companyStyles);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(StylesFacade);
    const emits = [];
    subject.companyStyles$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(companyStyles);
  });
  describe('constructor', () => {
    it('should dispatch loadCompanyStyles action when initialized', async () => {
      licenseAccountIdSignal.set('test');
      regionSignal.set('US');

      const action = StylesActions.loadCompanyStyles({ region: 'US' });
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch').mockImplementation();

      TestBed.inject(StylesFacade);

      await TestBed.inject(ApplicationRef).whenStable();

      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });

    it('should not dispatch loadCompanyStyles action when licenseAccountId is not available', async () => {
      licenseAccountIdSignal.set(null);
      regionSignal.set('US');

      const action = StylesActions.loadCompanyStyles({ region: 'US' });
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch').mockImplementation();

      TestBed.inject(StylesFacade);

      await TestBed.inject(ApplicationRef).whenStable();

      expect(mockStore.dispatch).not.toHaveBeenCalledWith(action);
    });

    it('should not dispatch loadCompanyStyles action when region is not available', async () => {
      licenseAccountIdSignal.set('test');
      regionSignal.set(null);

      const action = StylesActions.loadCompanyStyles({ region: null });
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch').mockImplementation();

      TestBed.inject(StylesFacade);

      await TestBed.inject(ApplicationRef).whenStable();

      expect(mockStore.dispatch).not.toHaveBeenCalledWith(action);
    });

    it('should dispatch loadCompanyStyles again when licenseAccountId changes and region remains the same', async () => {
      licenseAccountIdSignal.set('test');
      regionSignal.set('US');

      const action1 = StylesActions.loadCompanyStyles({ region: 'US' });
      const mockStore = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(mockStore, 'dispatch');

      const facade = TestBed.inject(StylesFacade);

      // Wait for the next tick to allow effects to process
      await TestBed.inject(ApplicationRef).whenStable();

      expect(dispatchSpy.mock.calls[0]).toEqual([action1]);

      licenseAccountIdSignal.set('test2');

      const action2 = StylesActions.loadCompanyStyles({ region: 'US' });
      await TestBed.inject(ApplicationRef).whenStable();

      expect(dispatchSpy.mock.calls.length).toBe(2);
      expect(dispatchSpy.mock.calls[1]).toEqual([action2]);
    });
  });

  it('jobStyles$ should return the job styles data', () => {
    const jobStyles = {
      id: 132556,
      jobId: 'JOB_ID_MOCK',
      name: 'CUSTOM RANK',
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: 'Solid',
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
    };
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'select').mockImplementation((selector) => {
      if (selector === (stylesQuery.getJobStyles as any)) {
        return of(jobStyles);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(StylesFacade);
    const emits = [];
    subject.jobStyles$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(jobStyles);
  });

  it('loadJobStyles() should dispatch an action to load the job styles ', () => {
    const JOB_ID = 'job-id';
    const action = StylesActions.loadJobStyles({ jobId: JOB_ID, industry: Industry.Electrical });
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'dispatch').mockImplementation();

    const subject = TestBed.inject(StylesFacade);
    subject.loadJobStyles(JOB_ID, Industry.Electrical);

    expect(mockStore.dispatch).toHaveBeenCalledExactlyOnceWith(action);
  });

  it('toggleCreateStyleDialog() should dispatch the action toggleCreateStyleDialog', () => {
    const action = StylesActions.toggleCreateStyleDialog();
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'dispatch').mockImplementation();

    const subject = TestBed.inject(StylesFacade);
    subject.toggleCreateStyleDialog();

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('toggleAddCompanyStylesDialog() should dispatch the action toggleAddCompanyStylesDialog', () => {
    const action = StylesActions.toggleAddCompanyStylesDialog();
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'dispatch').mockImplementation();

    const subject = TestBed.inject(StylesFacade);
    subject.toggleAddCompanyStylesDialog();

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('toggleCreateStyleForLayerDialog() should dispatch the action toggleCreateStyleForLayerDialog', () => {
    const action = StylesActions.toggleCreateStyleForLayerDialog({
      layerId: 'layer-id',
      layerName: 'layer-name',
    });
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'dispatch').mockImplementation();

    const subject = TestBed.inject(StylesFacade);
    subject.toggleCreateStyleForLayerDialog('layer-id', 'layer-name');

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('forceClosePopupDialogs() should dispatch the action forceClosePopupDialogs', () => {
    const action = StylesActions.forceClosePopupDialogs();
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'dispatch').mockImplementation();

    const subject = TestBed.inject(StylesFacade);
    subject.forceClosePopupDialogs();

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('createCompanyStyle() should dispatch the action createCompanyStyle', () => {
    const mockStyle = <any>{ name: 'test' };
    const action = StylesActions.createCompanyStyle({ style: mockStyle });
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'dispatch').mockImplementation();

    const subject = TestBed.inject(StylesFacade);
    subject.createCompanyStyle(mockStyle);

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('createJobStyle() should dispatch the action createJobStyle', () => {
    const mockStyle = <any>{ name: 'test' };
    const action = StylesActions.createJobStyle({ style: mockStyle });
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'dispatch').mockImplementation();

    const subject = TestBed.inject(StylesFacade);
    subject.createJobStyle(mockStyle);

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('createCompanyStyleForNewLayer() should dispatch the action createCompanyStyleForNewLayer', () => {
    const mockStyle = <any>{ name: 'test' };
    const action = StylesActions.createCompanyStyleForNewLayer({
      style: mockStyle,
      layerId: 'layer-id',
      layerName: 'layer-name',
    });
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'dispatch').mockImplementation();

    const subject = TestBed.inject(StylesFacade);
    subject.createCompanyStyleForNewLayer(mockStyle, 'layer-id', 'layer-name');

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('createJobStyleForNewLayer() should dispatch the action createJobStyleForNewLayer', () => {
    const mockStyle = <any>{ name: 'test', jobId: 'job-id' };
    const action = StylesActions.createJobStyleForNewLayer({
      style: mockStyle,
      layerId: 'layer-id',
      layerName: 'layer-name',
    });
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'dispatch').mockImplementation();

    const subject = TestBed.inject(StylesFacade);
    subject.createJobStyleForNewLayer(mockStyle, 'layer-id', 'layer-name');

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('setSelectedStyle() should dispatch action setSelectedStyle', () => {
    const mockStyleId = 'test';
    const action = StylesActions.setSelectedStyle({ styleId: mockStyleId });
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'dispatch').mockImplementation();

    const subject = TestBed.inject(StylesFacade);
    subject.setSelectedStyle(mockStyleId);

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('editCompanyStyle() should dispatch the action editCompanyStyle', () => {
    const mockStyle = <any>{ name: 'test' };
    const action = StylesActions.editCompanyStyle({ style: mockStyle });
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'dispatch').mockImplementation();

    const subject = TestBed.inject(StylesFacade);
    subject.editCompanyStyle(mockStyle);

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('editJobStyle() should dispatch the action editJobStyle', () => {
    const mockStyle = <any>{ name: 'test' };
    const action = StylesActions.editJobStyle({ style: mockStyle });
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'dispatch').mockImplementation();

    const subject = TestBed.inject(StylesFacade);
    subject.editJobStyle(mockStyle);

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('clearSelectedStyle() should dispatch the action clearSelectedStyle', () => {
    const action = StylesActions.clearSelectedStyle();
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'dispatch').mockImplementation();

    const subject = TestBed.inject(StylesFacade);
    subject.clearSelectedStyle();

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('setSelectedStyle() should dispatch the action setSelectedStyle', () => {
    const action = StylesActions.setSelectedStyle({ styleId: 'test' });
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'dispatch').mockImplementation();

    const subject = TestBed.inject(StylesFacade);
    subject.setSelectedStyle('test');

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('setActiveStyle() should dispatch the action setActiveStyle', () => {
    const action = StylesActions.setActiveStyle({ styleId: 'test' });
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'dispatch').mockImplementation();

    const subject = TestBed.inject(StylesFacade);
    subject.setActiveStyle('test');

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('clearJobStyles() should dispatch the action clearJobStyles', () => {
    const action = StylesActions.clearJobStyles();
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'dispatch').mockImplementation();

    const subject = TestBed.inject(StylesFacade);
    subject.clearJobStyles();

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('deleteCompanyStyle() should dispatch the action deleteCompanyStyle', () => {
    const action = StylesActions.deleteCompanyStyle();
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'dispatch').mockImplementation();

    const subject = TestBed.inject(StylesFacade);
    subject.deleteCompanyStyle();

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('deleteJobStyle() should dispatch the action deleteJobStyle', () => {
    const action = StylesActions.deleteJobStyle();
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'dispatch').mockImplementation();

    const subject = TestBed.inject(StylesFacade);
    subject.deleteJobStyle();

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('addCompanyStylesToJob() should dispatch the action addCompanyStylesToJob', () => {
    const mockInput = <any>{ styleIds: ['test'], jobId: 'test' };
    const action = StylesActions.addCompanyStylesToJob(mockInput);
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'dispatch').mockImplementation();

    const subject = TestBed.inject(StylesFacade);
    subject.addCompanyStylesToJob(['test'], 'test');

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  describe('syncActiveStyleNameWithUserSettings', () => {
    let store: MockStore;

    beforeEach(() => {
      jest.useFakeTimers();

      store = TestBed.inject(Store) as MockStore;
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should set active style name when user settings contain it', async () => {
      jest.spyOn(userSettingsApi, 'userSettings').mockReturnValue({ activeStyleName: 'active-style-name' });
      jest.spyOn(userSettingsApi, 'loadedPromise', 'get').mockReturnValue(Promise.resolve());
      jest.spyOn(store, 'dispatch').mockImplementation();

      TestBed.inject(StylesFacade);
      await jest.runAllTimersAsync();

      expect(store.dispatch).toHaveBeenCalledWith(StylesActions.setActiveStyleName({ styleName: 'active-style-name' }));
    });

    it('should not set active style name when user settings do not contain it', async () => {
      jest.spyOn(userSettingsApi, 'userSettings').mockReturnValue({});
      jest.spyOn(userSettingsApi, 'loadedPromise', 'get').mockReturnValue(Promise.resolve());
      jest.spyOn(store, 'dispatch').mockImplementation();

      TestBed.inject(StylesFacade);
      await jest.runAllTimersAsync();

      expect(store.dispatch).not.toHaveBeenCalledWith(
        expect.objectContaining({ type: '[Styles] Set Active Style Name' })
      );
    });

    it('should update active style name when active style name differs from the active style name from user settings', async () => {
      jest.spyOn(userSettingsApi, 'userSettings').mockReturnValue({});
      jest.spyOn(userSettingsApi, 'loadedPromise', 'get').mockReturnValue(Promise.resolve());
      jest.spyOn(store, 'dispatch').mockImplementation();
      store.overrideSelector(stylesQuery.getActiveStyleName, 'other-style-name');

      TestBed.inject(StylesFacade);
      await jest.runAllTimersAsync();

      expect(userSettingsApi.updateUserSettings).toHaveBeenCalledWith('activeStyleName', 'other-style-name');
    });

    it('should not update active style name in user settings when active style name equals active style name from user settings', async () => {
      jest.spyOn(userSettingsApi, 'userSettings').mockReturnValue({ activeStyleName: 'same-style-name' });
      jest.spyOn(userSettingsApi, 'loadedPromise', 'get').mockReturnValue(Promise.resolve());
      jest.spyOn(store, 'dispatch').mockImplementation();
      store.overrideSelector(stylesQuery.getActiveStyleName, 'same-style-name');

      TestBed.inject(StylesFacade);
      await jest.runAllTimersAsync();

      expect(userSettingsApi.updateUserSettings).not.toHaveBeenCalled();
    });

    it('should not update active style name when loadedPromise does not resolve', async () => {
      jest.spyOn(userSettingsApi, 'userSettings').mockReturnValue({ activeStyleName: 'active-style-name' });
      jest.spyOn(userSettingsApi, 'loadedPromise', 'get').mockReturnValue(new Promise<void>(() => {}));
      jest.spyOn(store, 'dispatch').mockImplementation();

      TestBed.inject(StylesFacade);
      await jest.runAllTimersAsync();

      expect(store.dispatch).not.toHaveBeenCalledWith(
        expect.objectContaining({ type: '[Styles] Set Active Style Name' })
      );
      expect(userSettingsApi.updateUserSettings).not.toHaveBeenCalled();
    });
  });
});
