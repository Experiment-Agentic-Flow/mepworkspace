import { TestBed } from '@angular/core/testing';
import { Workshop } from '@hcworkspace/fabui/shared/settings';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { firstValueFrom, ReplaySubject } from 'rxjs';
import * as SettingsActions from './settings.actions';
import { SettingsFacade } from './settings.facade';
import { settingsQuery } from './settings.selectors';

describe('SettingsFacade', () => {
  let store: MockStore;
  let facade: SettingsFacade;
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject<Action>(1);

    TestBed.configureTestingModule({
      providers: [SettingsFacade, provideMockStore(), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(MockStore);
    facade = TestBed.inject(SettingsFacade);
  });

  it('should dispatch getWorkshops', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.getWorkshops('settings.workshop-list');

    expect(dispatchSpy).toHaveBeenCalledWith(
      SettingsActions.getWorkshops({ apiMessagesContext: 'settings.workshop-list' })
    );
  });

  it('should dispatch getWorkshops without context when not provided', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.getWorkshops();

    expect(dispatchSpy).toHaveBeenCalledWith(SettingsActions.getWorkshops({}));
  });

  it('should dispatch createWorkshop', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.createWorkshop({ name: 'Fabrication Bay A' }, 'settings.workshop-create');

    expect(dispatchSpy).toHaveBeenCalledWith(
      SettingsActions.createWorkshop({
        workshop: { name: 'Fabrication Bay A' },
        apiMessagesContext: 'settings.workshop-create',
      })
    );
  });

  it('should dispatch createWorkshop without context when not provided', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.createWorkshop({ name: 'Fabrication Bay A' });

    expect(dispatchSpy).toHaveBeenCalledWith(
      SettingsActions.createWorkshop({
        workshop: { name: 'Fabrication Bay A' },
      })
    );
  });

  it('should dispatch updateWorkshop', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.updateWorkshop('1', { name: 'Fabrication Bay B' }, 'settings.workshop-update');

    expect(dispatchSpy).toHaveBeenCalledWith(
      SettingsActions.updateWorkshop({
        id: '1',
        workshop: { name: 'Fabrication Bay B' },
        apiMessagesContext: 'settings.workshop-update',
      })
    );
  });

  it('should dispatch updateWorkshop without context when not provided', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.updateWorkshop('1', { name: 'Fabrication Bay B' });

    expect(dispatchSpy).toHaveBeenCalledWith(
      SettingsActions.updateWorkshop({
        id: '1',
        workshop: { name: 'Fabrication Bay B' },
      })
    );
  });

  it('should dispatch deleteWorkshop', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.deleteWorkshop('1', 'settings.workshop-delete');

    expect(dispatchSpy).toHaveBeenCalledWith(
      SettingsActions.deleteWorkshop({
        id: '1',
        apiMessagesContext: 'settings.workshop-delete',
      })
    );
  });

  it('should dispatch patchWorkshopName', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.patchWorkshopName('1', 'Fabrication Bay C', 'settings.workshop-patch-name');

    expect(dispatchSpy).toHaveBeenCalledWith(
      SettingsActions.patchWorkshopName({
        id: '1',
        name: 'Fabrication Bay C',
        apiMessagesContext: 'settings.workshop-patch-name',
      })
    );
  });

  it('should dispatch patchWorkshopName without context when not provided', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.patchWorkshopName('1', 'Fabrication Bay C');

    expect(dispatchSpy).toHaveBeenCalledWith(
      SettingsActions.patchWorkshopName({
        id: '1',
        name: 'Fabrication Bay C',
      })
    );
  });

  it('should dispatch deleteWorkshop without context when not provided', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.deleteWorkshop('1');

    expect(dispatchSpy).toHaveBeenCalledWith(
      SettingsActions.deleteWorkshop({
        id: '1',
      })
    );
  });

  it('should expose selectors', async () => {
    const workshops: Workshop[] = [{ id: '1', name: 'Fabrication Bay A' }];
    store.overrideSelector(settingsQuery.getWorkshops, workshops);
    store.overrideSelector(settingsQuery.getLoading, true);
    store.overrideSelector(settingsQuery.getError, null);

    await expect(firstValueFrom(facade.workshops$)).resolves.toEqual(workshops);
    await expect(firstValueFrom(facade.loading$)).resolves.toBe(true);
    await expect(firstValueFrom(facade.error$)).resolves.toBeNull();
  });

  it('should expose createWorkshopSuccess$', async () => {
    const workshop: Workshop = { id: '1', name: 'Fabrication Bay A' };
    const resultPromise = firstValueFrom(facade.createWorkshopSuccess$);

    actions$.next(SettingsActions.createWorkshopSuccess({ workshop }));

    await expect(resultPromise).resolves.toMatchObject({ workshop });
  });

  it('should expose updateWorkshopSuccess$', async () => {
    const workshop: Workshop = { id: '1', name: 'Fabrication Bay A Updated' };
    const resultPromise = firstValueFrom(facade.updateWorkshopSuccess$);

    actions$.next(SettingsActions.updateWorkshopSuccess({ workshop }));

    await expect(resultPromise).resolves.toMatchObject({ workshop });
  });

  it('should expose deleteWorkshopSuccess$', async () => {
    const resultPromise = firstValueFrom(facade.deleteWorkshopSuccess$);

    actions$.next(SettingsActions.deleteWorkshopSuccess({ id: '1' }));

    await expect(resultPromise).resolves.toMatchObject({ id: '1' });
  });

  it('should expose createWorkshopFailure$', async () => {
    const resultPromise = firstValueFrom(facade.createWorkshopFailure$);

    actions$.next(SettingsActions.createWorkshopFailure({ error: { status: 500 }, isConflict: false }));

    await expect(resultPromise).resolves.toMatchObject({ isConflict: false });
  });

  it('should expose updateWorkshopFailure$', async () => {
    const resultPromise = firstValueFrom(facade.updateWorkshopFailure$);

    actions$.next(SettingsActions.updateWorkshopFailure({ error: { status: 500 }, isConflict: false }));

    await expect(resultPromise).resolves.toMatchObject({ isConflict: false });
  });

  it('should expose patchWorkshopNameSuccess$', async () => {
    const workshop: Workshop = { id: '1', name: 'Fabrication Bay A Updated' };
    const resultPromise = firstValueFrom(facade.patchWorkshopNameSuccess$);

    actions$.next(SettingsActions.patchWorkshopNameSuccess({ workshop }));

    await expect(resultPromise).resolves.toMatchObject({ workshop });
  });

  it('should expose patchWorkshopNameFailure$', async () => {
    const resultPromise = firstValueFrom(facade.patchWorkshopNameFailure$);

    actions$.next(SettingsActions.patchWorkshopNameFailure({ error: { status: 500 }, isConflict: false }));

    await expect(resultPromise).resolves.toMatchObject({ isConflict: false });
  });

  it('should expose deleteWorkshopFailure$', async () => {
    const resultPromise = firstValueFrom(facade.deleteWorkshopFailure$);

    actions$.next(SettingsActions.deleteWorkshopFailure({ error: { status: 500 } }));

    await expect(resultPromise).resolves.toBeDefined();
  });
});
