import { TestBed } from '@angular/core/testing';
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

  describe('copy', () => {
    it('should copy', async () => {
      stateService.keyboardShortcuts$ = of({
        copy: 'ctrl+c',
      });

      const { copy } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      copy.callback();
      expect(sharedGraphicalTakeoffFacade.copy).toHaveBeenCalled();

      expect(await firstValueFrom(copy.combo$)).toBe('ctrl+c');
      expect(copy.description).toBe('takeoff.footer.copy');
    });
  });

  describe('paste', () => {
    it('should paste', async () => {
      stateService.keyboardShortcuts$ = of({
        paste: 'ctrl+v',
      });

      const { paste } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      paste.callback();
      expect(sharedGraphicalTakeoffFacade.paste).toHaveBeenCalled();

      expect(await firstValueFrom(paste.combo$)).toBe('ctrl+v');
      expect(paste.description).toBe('takeoff.footer.paste');
    });
  });

  describe('undo', () => {
    it('should undo in run', async () => {
      stateService.keyboardShortcuts$ = of({
        undo: 'ctrl+z',
      });

      const { undo } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      undo.callback();
      expect(sharedGraphicalTakeoffFacade.undoInRun).toHaveBeenCalled();

      expect(await firstValueFrom(undo.combo$)).toBe('ctrl+z');
      expect(undo.description).toBe('takeoff.footer.undo');
    });
  });

  describe('previousDrawing', () => {
    it('should select previous drawing', async () => {
      stateService.keyboardShortcuts$ = of({
        previousDrawing: 'a',
      });

      const { previousDrawing } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      previousDrawing.callback();
      expect(drawingsApi.selectPreviousDrawing).toHaveBeenCalled();

      expect(await firstValueFrom(previousDrawing.combo$)).toBe('a');
      expect(previousDrawing.description).toBe('takeoff.footer.previousDrawing');
    });
  });

  describe('nextDrawing', () => {
    it('should select next drawing', async () => {
      stateService.keyboardShortcuts$ = of({
        nextDrawing: 'b',
      });

      const { nextDrawing } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      nextDrawing.callback();
      expect(drawingsApi.selectNextDrawing).toHaveBeenCalled();

      expect(await firstValueFrom(nextDrawing.combo$)).toBe('b');
      expect(nextDrawing.description).toBe('takeoff.footer.nextDrawing');
    });
  });

  describe('previouslySelectedDrawing', () => {
    it('should select previously selected drawing', async () => {
      stateService.keyboardShortcuts$ = of({
        previouslySelectedDrawing: 'c',
      });

      const { previouslySelectedDrawing } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      previouslySelectedDrawing.callback();
      expect(drawingsApi.selectPreviouslySelectedDrawing).toHaveBeenCalled();

      expect(await firstValueFrom(previouslySelectedDrawing.combo$)).toBe('c');
      expect(previouslySelectedDrawing.description).toBe('takeoff.footer.previouslySelectedDrawing');
    });
  });

  describe('nextSelectedDrawing', () => {
    it('should select next selected drawing', async () => {
      stateService.keyboardShortcuts$ = of({
        nextSelectedDrawing: 'd',
      });

      const { nextSelectedDrawing } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      nextSelectedDrawing.callback();
      expect(drawingsApi.selectNextSelectedDrawing).toHaveBeenCalled();

      expect(await firstValueFrom(nextSelectedDrawing.combo$)).toBe('d');
      expect(nextSelectedDrawing.description).toBe('takeoff.footer.nextSelectedDrawing');
    });
  });

  describe('openLayerSelector', () => {
    it('should open layer selector', async () => {
      stateService.keyboardShortcuts$ = of({
        setActiveLayer: 'e',
      });

      const { openLayerSelector } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      openLayerSelector.callback();
      expect(sharedGraphicalTakeoffFacade.openLayerSelector).toHaveBeenCalled();

      expect(await firstValueFrom(openLayerSelector.combo$)).toBe('e');
      expect(openLayerSelector.description).toBe('takeoff.footer.setActiveLayer');
    });
  });

  describe('openStyleSelector', () => {
    it('should open style selector', async () => {
      stateService.keyboardShortcuts$ = of({
        setActiveStyle: 'f',
      });

      const { openStyleSelector } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      openStyleSelector.callback();
      expect(sharedGraphicalTakeoffFacade.openStyleSelector).toHaveBeenCalled();

      expect(await firstValueFrom(openStyleSelector.combo$)).toBe('f');
      expect(openStyleSelector.description).toBe('takeoff.footer.setActiveStyle');
    });
  });

  describe('autoCountSearch', () => {
    it('should draw primary search', async () => {
      stateService.keyboardShortcuts$ = of({
        search: 'g',
      });

      const { autoCountSearch } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      autoCountSearch.callback();
      expect(autocountApi.drawPrimarySearch).toHaveBeenCalled();

      expect(await firstValueFrom(autoCountSearch.combo$)).toBe('g');
      expect(autoCountSearch.description).toBe('takeoff.footer.autoCountSearch');
    });
  });

  describe('addToRun', () => {
    it('should activate add to run tool', async () => {
      stateService.keyboardShortcuts$ = of({
        addToRun: 'h',
      });

      const { addToRun } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      addToRun.callback();
      expect(sharedGraphicalTakeoffFacade.activateAddToRunTool).toHaveBeenCalled();

      expect(await firstValueFrom(addToRun.combo$)).toBe('h');
      expect(addToRun.description).toBe('takeoff.footer.addToRun');
    });
  });

  describe('uncount', () => {
    it('should uncount', async () => {
      stateService.keyboardShortcuts$ = of({
        uncount: 'i',
      });

      const { uncount } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      uncount.callback();
      expect(sharedGraphicalTakeoffFacade.uncountAnnotation).toHaveBeenCalled();

      expect(await firstValueFrom(uncount.combo$)).toBe('i');
      expect(uncount.description).toBe('takeoff.footer.uncount');
    });
  });

  describe('disconnect', () => {
    it('should disconnect', async () => {
      stateService.keyboardShortcuts$ = of({
        disconnect: 'j',
      });

      const { disconnect } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      disconnect.callback();
      expect(sharedGraphicalTakeoffFacade.disconnect).toHaveBeenCalled();

      expect(await firstValueFrom(disconnect.combo$)).toBe('j');
      expect(disconnect.description).toBe('takeoff.footer.disconnect');
    });
  });

  describe('togglePolarOverride', () => {
    it('should toggle polar override', async () => {
      stateService.keyboardShortcuts$ = of({
        polar: 'Ctrl',
      });

      const { togglePolarOverride } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      togglePolarOverride.callback();
      expect(sharedGraphicalTakeoffFacade.togglePolarOverride).toHaveBeenCalled();

      expect(await firstValueFrom(togglePolarOverride.combo$)).toBe('Ctrl');
      expect(togglePolarOverride.description).toBe('takeoff.footer.activatePolarMode');
    });
  });
});
