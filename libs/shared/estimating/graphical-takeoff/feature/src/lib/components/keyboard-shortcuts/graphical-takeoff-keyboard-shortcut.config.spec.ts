import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { GraphicalTakeoffKeyboardShortcutConfig } from './graphical-takeoff-keyboard-shortcut.config';

describe('GraphicalTakeoffKeyboardShortcutConfig', () => {
  let autocountApi: AutocountApi;
  let drawingsApi: DrawingsApi;
  let stateService: StateService;
  let translocoService: TranslocoService;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

  beforeEach(() => {
    autocountApi = MockService(AutocountApi, {
      drawPrimarySearch: jasmine.createSpy('autocountApi.drawPrimarySearch'),
    });

    drawingsApi = MockService(DrawingsApi, {
      selectPreviousDrawing: jasmine.createSpy('drawingApi.selectPreviousDrawing'),
      selectNextDrawing: jasmine.createSpy('drawingApi.selectNextDrawing'),
      selectPreviouslySelectedDrawing: jasmine.createSpy('drawingApi.selectPreviouslySelectedDrawing'),
      selectNextSelectedDrawing: jasmine.createSpy('drawingApi.selectNextSelectedDrawing'),
    });

    stateService = MockService(StateService, {
      keyboardShortcuts$: EMPTY,
    });

    translocoService = MockService(TranslocoService);
    spyOn(translocoService, 'translate').and.callFake((key: string) => key as any);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade);
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    TestBed.configureTestingModule({
      providers: [
        GraphicalTakeoffKeyboardShortcutConfig,
        { provide: AutocountApi, useValue: autocountApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: StateService, useValue: stateService },
        { provide: TranslocoService, useValue: translocoService },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
      ],
    });
  });

  it('should create', () => {
    const config = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the keyboard shortcuts for main window', fakeAsync(() => {
    const keys = {
      previousDrawing: 'ctrl+shift+left',
      nextDrawing: 'ctrl+shift+right',
      previouslySelectedDrawing: 'ctrl+shift+up',
      nextSelectedDrawing: 'ctrl+shift+down',
      setActiveLayer: 'ctrl+shift+l',
      setActiveStyle: 'ctrl+shift+s',
      autocountSearch: 'ctrl+shift+f',
      addToRun: 'ctrl+a',
    };
    stateService.keyboardShortcuts$ = of({
      previousDrawing: keys.previousDrawing,
      nextDrawing: keys.nextDrawing,
      previouslySelectedDrawing: keys.previouslySelectedDrawing,
      nextSelectedDrawing: keys.nextSelectedDrawing,
      setActiveLayer: keys.setActiveLayer,
      setActiveStyle: keys.setActiveStyle,
      search: keys.autocountSearch,
      addToRun: keys.addToRun,
    });
    const config = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);
    const keyboardShortcuts = config.getKeyboardShortcuts();

    expect(keyboardShortcuts.length).toBe(8);

    expect(keyboardShortcuts[0].description).toBe('takeoff.footer.previousDrawing');
    expect(keyboardShortcuts[1].description).toBe('takeoff.footer.nextDrawing');
    expect(keyboardShortcuts[2].description).toBe('takeoff.footer.previouslySelectedDrawing');
    expect(keyboardShortcuts[3].description).toBe('takeoff.footer.nextSelectedDrawing');
    expect(keyboardShortcuts[4].description).toBe('takeoff.footer.setActiveLayer');
    expect(keyboardShortcuts[5].description).toBe('takeoff.footer.setActiveStyle');
    expect(keyboardShortcuts[6].description).toBe('takeoff.footer.autoCountSearch');
    expect(keyboardShortcuts[7].description).toBe('takeoff.footer.addToRun');

    keyboardShortcuts.forEach((keyboardShortcut) => {
      keyboardShortcut.callback();
    });

    expect(drawingsApi.selectPreviousDrawing).toHaveBeenCalled();
    expect(drawingsApi.selectNextDrawing).toHaveBeenCalled();
    expect(drawingsApi.selectPreviouslySelectedDrawing).toHaveBeenCalled();
    expect(drawingsApi.selectNextSelectedDrawing).toHaveBeenCalled();
    expect(sharedGraphicalTakeoffFacade.openLayerSelector).toHaveBeenCalled();
    expect(sharedGraphicalTakeoffFacade.openStyleSelector).toHaveBeenCalled();
    expect(autocountApi.drawPrimarySearch).toHaveBeenCalled();
    expect(sharedGraphicalTakeoffFacade.activateAddToRunTool).toHaveBeenCalled();

    keyboardShortcuts.forEach((keyboardShortcut, index) => {
      firstValueFrom(keyboardShortcut.combo$).then((comboValue) => {
        expect(comboValue).toBe(Object.values(keys)[index]);
      });

      tick();
    });

    expect(translocoService.translate).toHaveBeenCalledTimes(8);

    expect(translocoService.translate).toHaveBeenCalledWith('takeoff.footer.previousDrawing');
    expect(translocoService.translate).toHaveBeenCalledWith('takeoff.footer.nextDrawing');
    expect(translocoService.translate).toHaveBeenCalledWith('takeoff.footer.previouslySelectedDrawing');
    expect(translocoService.translate).toHaveBeenCalledWith('takeoff.footer.nextSelectedDrawing');
    expect(translocoService.translate).toHaveBeenCalledWith('takeoff.footer.setActiveLayer');
    expect(translocoService.translate).toHaveBeenCalledWith('takeoff.footer.setActiveStyle');
    expect(translocoService.translate).toHaveBeenCalledWith('takeoff.footer.autoCountSearch');
    expect(translocoService.translate).toHaveBeenCalledWith('takeoff.footer.addToRun');
  }));

  it('should provide the keyboard shortcuts for secondary window', fakeAsync(() => {
    const keys = {
      addToRun: 'ctrl+a',
    };
    stateService.keyboardShortcuts$ = of({
      addToRun: keys.addToRun,
    });

    const config = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);
    const keyboardShortcuts = config.getKeyboardShortcuts({ detachedMode: true });

    expect(keyboardShortcuts.length).toBe(1);

    expect(keyboardShortcuts[0].description).toBe('takeoff.footer.addToRun');

    keyboardShortcuts.forEach((keyboardShortcut) => {
      keyboardShortcut.callback();
    });

    expect(sharedGraphicalTakeoffFacade.activateAddToRunTool).toHaveBeenCalled();

    keyboardShortcuts.forEach((keyboardShortcut, index) => {
      firstValueFrom(keyboardShortcut.combo$).then((comboValue) => {
        expect(comboValue).toBe(Object.values(keys)[index]);
      });

      tick();
    });

    expect(translocoService.translate).toHaveBeenCalledWith('takeoff.footer.addToRun');
  }));
});
