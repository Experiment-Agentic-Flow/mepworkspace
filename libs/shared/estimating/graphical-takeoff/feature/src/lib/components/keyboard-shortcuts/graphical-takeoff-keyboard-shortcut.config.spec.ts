import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { GraphicalTakeoffKeyboardShortcutConfig } from './graphical-takeoff-keyboard-shortcut.config';

describe('GraphicalTakeoffKeyboardShortcutConfig', () => {
  let drawingsApi: DrawingsApi;
  let stateService: StateService;
  let translocoService: TranslocoService;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

  beforeEach(() => {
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
    };
    stateService.keyboardShortcuts$ = of({
      previousDrawing: keys.previousDrawing,
      nextDrawing: keys.nextDrawing,
      previouslySelectedDrawing: keys.previouslySelectedDrawing,
      nextSelectedDrawing: keys.nextSelectedDrawing,
      setActiveLayer: keys.setActiveLayer,
      setActiveStyle: keys.setActiveStyle,
    });
    const config = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);
    const keyboardShortcuts = config.getKeyboardShortcuts();

    expect(keyboardShortcuts.length).toBe(6);

    expect(keyboardShortcuts[0].description).toBe('takeoff.footer.previousDrawing');
    expect(keyboardShortcuts[1].description).toBe('takeoff.footer.nextDrawing');
    expect(keyboardShortcuts[2].description).toBe('takeoff.footer.previouslySelectedDrawing');
    expect(keyboardShortcuts[3].description).toBe('takeoff.footer.nextSelectedDrawing');
    expect(keyboardShortcuts[4].description).toBe('takeoff.footer.setActiveLayer');
    expect(keyboardShortcuts[5].description).toBe('takeoff.footer.setActiveStyle');

    keyboardShortcuts.forEach((keyboardShortcut) => {
      keyboardShortcut.callback();
    });

    expect(drawingsApi.selectPreviousDrawing).toHaveBeenCalled();
    expect(drawingsApi.selectNextDrawing).toHaveBeenCalled();
    expect(drawingsApi.selectPreviouslySelectedDrawing).toHaveBeenCalled();
    expect(drawingsApi.selectNextSelectedDrawing).toHaveBeenCalled();
    expect(sharedGraphicalTakeoffFacade.openLayerSelector).toHaveBeenCalled();
    expect(sharedGraphicalTakeoffFacade.openStyleSelector).toHaveBeenCalled();

    keyboardShortcuts.forEach((keyboardShortcut, index) => {
      firstValueFrom(keyboardShortcut.combo$).then((comboValue) => {
        expect(comboValue).toBe(Object.values(keys)[index]);
      });

      tick();
    });

    expect(translocoService.translate).toHaveBeenCalledTimes(6);

    expect(translocoService.translate).toHaveBeenCalledWith('takeoff.footer.previousDrawing');
    expect(translocoService.translate).toHaveBeenCalledWith('takeoff.footer.nextDrawing');
    expect(translocoService.translate).toHaveBeenCalledWith('takeoff.footer.previouslySelectedDrawing');
    expect(translocoService.translate).toHaveBeenCalledWith('takeoff.footer.nextSelectedDrawing');
    expect(translocoService.translate).toHaveBeenCalledWith('takeoff.footer.setActiveLayer');
    expect(translocoService.translate).toHaveBeenCalledWith('takeoff.footer.setActiveStyle');
  }));

  it('should provide the keyboard shortcuts for secondary window', () => {
    const config = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);
    const keyboardShortcuts = config.getKeyboardShortcuts({ detachedMode: true });

    expect(keyboardShortcuts.length).toBe(0);
  });
});
