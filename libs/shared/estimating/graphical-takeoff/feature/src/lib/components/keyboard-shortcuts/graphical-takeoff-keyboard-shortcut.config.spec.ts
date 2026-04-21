import { TestBed } from '@angular/core/testing';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ToolHotkeyService } from '../../services/tool-hotkey.service';
import { GraphicalTakeoffKeyboardShortcutConfig } from './graphical-takeoff-keyboard-shortcut.config';
import { KeyboardShortcutData } from './keyboard-shortcuts.component';
import { KeyboardShortcutTriggerOption } from '@hcworkspace/shared/estimating/user-company-settings/model';

describe('GraphicalTakeoffKeyboardShortcutConfig', () => {
  let autocountApi: AutocountApi;
  let drawingsApi: DrawingsApi;
  let stateService: StateService;
  let translocoService: TranslocoService;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let toolHotkeyService: ToolHotkeyService;

  beforeEach(() => {
    autocountApi = MockService(AutocountApi, {
      drawPrimarySearch: jest.fn(),
    });

    drawingsApi = MockService(DrawingsApi, {
      selectPreviousDrawing: jest.fn(),
      selectNextDrawing: jest.fn(),
      selectPreviouslySelectedDrawing: jest.fn(),
      selectNextSelectedDrawing: jest.fn(),
      setRenameDrawingContext: jest.fn(),
    });

    stateService = MockService(StateService, {
      keyboardShortcuts$: EMPTY,
    });

    translocoService = MockService(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => key as any);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade);
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    toolHotkeyService = MockService(ToolHotkeyService);
    jest
      .spyOn(toolHotkeyService, 'buildHotkeyBindingFromMultipleBindings')
      .mockImplementation((bindings: string[]) => bindings.join(' + '));

    TestBed.configureTestingModule({
      providers: [
        GraphicalTakeoffKeyboardShortcutConfig,
        { provide: AutocountApi, useValue: autocountApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: StateService, useValue: stateService },
        { provide: ToolHotkeyService, useValue: toolHotkeyService },
        { provide: TranslocoService, useValue: translocoService },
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
        copy: { key: 'ctrl+c' },
      });

      const { copy } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      copy.callback();
      expect(sharedGraphicalTakeoffFacade.copy).toHaveBeenCalled();

      expect(await firstValueFrom(copy.combo$)).toBe('ctrl+c');
      expect(copy.description).toBe('sharedGraphicalTakeoffFeature.takeoff.copy');
    });
  });

  describe('paste', () => {
    it('should paste', async () => {
      stateService.keyboardShortcuts$ = of({
        paste: { key: 'ctrl+v' },
      });

      const { paste } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      paste.callback();
      expect(sharedGraphicalTakeoffFacade.paste).toHaveBeenCalled();

      expect(await firstValueFrom(paste.combo$)).toBe('ctrl+v');
      expect(paste.description).toBe('sharedGraphicalTakeoffFeature.takeoff.paste');
    });
  });

  describe('undo', () => {
    it('should undo in run', async () => {
      stateService.keyboardShortcuts$ = of({
        undo: { key: 'ctrl+z' },
      });

      const { undo } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      undo.callback();
      expect(sharedGraphicalTakeoffFacade.undoInRun).toHaveBeenCalled();

      expect(await firstValueFrom(undo.combo$)).toBe('ctrl+z');
      expect(undo.description).toBe('sharedGraphicalTakeoffFeature.takeoff.undo');
    });
  });

  describe('previousDrawing', () => {
    it('should select previous drawing', async () => {
      stateService.keyboardShortcuts$ = of({
        previousDrawing: { key: 'a' },
      });

      const { previousDrawing } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      previousDrawing.callback();
      expect(drawingsApi.selectPreviousDrawing).toHaveBeenCalled();

      expect(await firstValueFrom(previousDrawing.combo$)).toBe('a');
      expect(previousDrawing.description).toBe('sharedGraphicalTakeoffFeature.takeoff.previousDrawing');
    });
  });

  describe('nextDrawing', () => {
    it('should select next drawing', async () => {
      stateService.keyboardShortcuts$ = of({
        nextDrawing: { key: 'b' },
      });

      const { nextDrawing } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      nextDrawing.callback();
      expect(drawingsApi.selectNextDrawing).toHaveBeenCalled();

      expect(await firstValueFrom(nextDrawing.combo$)).toBe('b');
      expect(nextDrawing.description).toBe('sharedGraphicalTakeoffFeature.takeoff.nextDrawing');
    });
  });

  describe('previouslySelectedDrawing', () => {
    it('should select previously selected drawing', async () => {
      stateService.keyboardShortcuts$ = of({
        previouslySelectedDrawing: { key: 'c' },
      });

      const { previouslySelectedDrawing } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      previouslySelectedDrawing.callback();
      expect(drawingsApi.selectPreviouslySelectedDrawing).toHaveBeenCalled();

      expect(await firstValueFrom(previouslySelectedDrawing.combo$)).toBe('c');
      expect(previouslySelectedDrawing.description).toBe(
        'sharedGraphicalTakeoffFeature.takeoff.previouslySelectedDrawing'
      );
    });
  });

  describe('nextSelectedDrawing', () => {
    it('should select next selected drawing', async () => {
      stateService.keyboardShortcuts$ = of({
        nextSelectedDrawing: { key: 'd' },
      });

      const { nextSelectedDrawing } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      nextSelectedDrawing.callback();
      expect(drawingsApi.selectNextSelectedDrawing).toHaveBeenCalled();

      expect(await firstValueFrom(nextSelectedDrawing.combo$)).toBe('d');
      expect(nextSelectedDrawing.description).toBe('sharedGraphicalTakeoffFeature.takeoff.nextSelectedDrawing');
    });
  });

  describe('openLayerSelector', () => {
    it('should open layer selector', async () => {
      stateService.keyboardShortcuts$ = of({
        setActiveLayer: { key: 'e' },
      });

      const { openLayerSelector } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      openLayerSelector.callback();
      expect(sharedGraphicalTakeoffFacade.openLayerSelector).toHaveBeenCalled();

      expect(await firstValueFrom(openLayerSelector.combo$)).toBe('e');
      expect(openLayerSelector.description).toBe('sharedGraphicalTakeoffFeature.takeoff.setActiveLayer');
    });
  });

  describe('openStyleSelector', () => {
    it('should open style selector', async () => {
      stateService.keyboardShortcuts$ = of({
        setActiveStyle: { key: 'f' },
      });

      const { openStyleSelector } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      openStyleSelector.callback();
      expect(sharedGraphicalTakeoffFacade.openStyleSelector).toHaveBeenCalled();

      expect(await firstValueFrom(openStyleSelector.combo$)).toBe('f');
      expect(openStyleSelector.description).toBe('sharedGraphicalTakeoffFeature.takeoff.setActiveStyle');
    });
  });

  describe('autoCountSearch', () => {
    it('should draw primary search', async () => {
      stateService.keyboardShortcuts$ = of({
        search: { key: 'g' },
      });

      const { autoCountSearch } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      autoCountSearch.callback();
      expect(autocountApi.drawPrimarySearch).toHaveBeenCalled();

      expect(await firstValueFrom(autoCountSearch.combo$)).toBe('g');
      expect(autoCountSearch.description).toBe('sharedGraphicalTakeoffFeature.takeoff.autoCountSearch');
    });
  });

  describe('addToRun', () => {
    it('should activate add to run tool', async () => {
      stateService.keyboardShortcuts$ = of({
        addToRun: { key: 'h' },
      });

      const { addToRun } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      addToRun.callback();
      expect(sharedGraphicalTakeoffFacade.activateAddToRunTool).toHaveBeenCalled();

      expect(await firstValueFrom(addToRun.combo$)).toBe('h');
      expect(addToRun.description).toBe('sharedGraphicalTakeoffFeature.takeoff.addToRun');
    });
  });

  describe('uncount', () => {
    it('should override uncount is triggerOption is holdKeys', async () => {
      stateService.keyboardShortcuts$ = of({
        uncount: {
          key: 'i',
          triggerOption: KeyboardShortcutTriggerOption.hold,
        },
      });

      const { uncount } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      await uncount.callback();

      expect(sharedGraphicalTakeoffFacade.overrideUncountAnnotation).toHaveBeenCalled();
      expect(await firstValueFrom(uncount.combo$)).toBe('i');
      expect(uncount.description).toBe('sharedGraphicalTakeoffFeature.takeoff.uncount');
    });

    it('should toggle uncount is triggerOption is pressKeys', async () => {
      stateService.keyboardShortcuts$ = of({
        uncount: {
          key: 'i',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
      });

      const { uncount } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      await uncount.callback();

      expect(sharedGraphicalTakeoffFacade.toggleUncountAnnotation).toHaveBeenCalled();
      expect(await firstValueFrom(uncount.combo$)).toBe('i');
      expect(uncount.description).toBe('sharedGraphicalTakeoffFeature.takeoff.uncount');
    });
  });

  describe('disconnect', () => {
    it('should override disconnect is triggerOption is holdKeys', async () => {
      stateService.keyboardShortcuts$ = of({
        disconnect: { key: 'j', triggerOption: KeyboardShortcutTriggerOption.hold },
      });

      const { disconnect } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      await disconnect.callback();
      expect(sharedGraphicalTakeoffFacade.overrideDisconnect).toHaveBeenCalled();

      expect(await firstValueFrom(disconnect.combo$)).toBe('j');
      expect(disconnect.description).toBe('sharedGraphicalTakeoffFeature.takeoff.disconnect');
    });

    it('should toggle disconnect is triggerOption is pressKeys', async () => {
      stateService.keyboardShortcuts$ = of({
        disconnect: { key: 'j', triggerOption: KeyboardShortcutTriggerOption.press },
      });

      const { disconnect } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      await disconnect.callback();
      expect(sharedGraphicalTakeoffFacade.toggleDisconnect).toHaveBeenCalled();

      expect(await firstValueFrom(disconnect.combo$)).toBe('j');
      expect(disconnect.description).toBe('sharedGraphicalTakeoffFeature.takeoff.disconnect');
    });
  });

  describe('togglePolarOverride', () => {
    it('should toggle polar override', async () => {
      stateService.keyboardShortcuts$ = of({
        polar: { key: 'Ctrl' },
      });

      const { togglePolarOverride } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      togglePolarOverride.callback();
      expect(sharedGraphicalTakeoffFacade.togglePolarOverride).toHaveBeenCalled();

      expect(await firstValueFrom(togglePolarOverride.combo$)).toBe('Ctrl');
      expect(togglePolarOverride.description).toBe('sharedGraphicalTakeoffFeature.takeoff.activatePolarMode');
    });
  });

  describe('cancelRun', () => {
    it('should cancel run', async () => {
      stateService.keyboardShortcuts$ = of({
        cancelRun: { key: 'Esc' },
      });

      const { cancelRun } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      cancelRun.callback();
      expect(sharedGraphicalTakeoffFacade.cancelRun).toHaveBeenCalled();

      expect(await firstValueFrom(cancelRun.combo$)).toBe('Esc');
      expect(cancelRun.description).toBe('sharedGraphicalTakeoffFeature.canvas.cancelRun');
    });
  });

  describe('toggleAddersAndElevations', () => {
    it('should toggle adders and elevations', async () => {
      stateService.keyboardShortcuts$ = of({
        toggleAddersAndElevations: { key: 'Space' },
      });

      const { toggleAddersAndElevations } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      toggleAddersAndElevations.callback();
      expect(sharedGraphicalTakeoffFacade.toggleAddersAndElevations).toHaveBeenCalled();

      expect(await firstValueFrom(toggleAddersAndElevations.combo$)).toBe('Space');
      expect(toggleAddersAndElevations.description).toBe(
        'sharedGraphicalTakeoffFeature.canvas.toggleAddersAndElevations'
      );
    });
  });

  describe('manualRenameDrawing', () => {
    it('should toggle manual rename drawing', async () => {
      stateService.keyboardShortcuts$ = of({
        renameDrawing: { key: 'F2' },
      });

      const { manualRenameDrawing } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      manualRenameDrawing.callback();
      expect(drawingsApi.setRenameDrawingContext).toHaveBeenCalledWith('manual');

      expect(await firstValueFrom(manualRenameDrawing.combo$)).toBe('F2');
      expect(manualRenameDrawing.description).toBe('sharedGraphicalTakeoffFeature.canvas.renameDrawing');
    });
  });

  describe('toggleSearchText', () => {
    it('should toggle search text', async () => {
      stateService.keyboardShortcuts$ = of({
        textSearch: { key: 'ctrl+f' },
      });

      const { toggleSearchText } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      toggleSearchText.callback();
      expect(sharedGraphicalTakeoffFacade.toggleSearchText).toHaveBeenCalled();

      expect(await firstValueFrom(toggleSearchText.combo$)).toBe('ctrl+f');
      expect(toggleSearchText.description).toBe('sharedGraphicalTakeoffFeature.canvas.searchText');
    });

    it('should emit undefined for combo$ when textSearch key is not in keyboard shortcuts state', async () => {
      stateService.keyboardShortcuts$ = of({});

      const { toggleSearchText } = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      expect(await firstValueFrom(toggleSearchText.combo$)).toBeUndefined();
    });
  });

  describe('combineKeyboardShortcuts', () => {
    it('should combine keyboard shortcuts', async () => {
      const keyboardShortcutConfig = TestBed.inject(GraphicalTakeoffKeyboardShortcutConfig);

      const shortcut1: KeyboardShortcutData = {
        callback: jest.fn(),
        combo$: of('Ctrl+shortcut1'),
        description: 'shortcut1',
      };
      const shortcut2: KeyboardShortcutData = {
        callback: jest.fn(),
        combo$: of('Shift+shortcut2'),
        description: 'shortcut2',
      };

      const shortcut3: KeyboardShortcutData = {
        callback: jest.fn(),
        combo$: of('Alt+shortcut3'),
        description: 'shortcut3',
      };

      const combined = keyboardShortcutConfig.combineKeyboardShortcuts([shortcut1, shortcut2, shortcut3]);

      combined.callback();

      expect(shortcut1.callback).toHaveBeenCalled();
      expect(shortcut2.callback).toHaveBeenCalled();
      expect(shortcut3.callback).toHaveBeenCalled();

      expect(await firstValueFrom(combined.combo$)).toEqual('Ctrl+shortcut1 + Shift+shortcut2 + Alt+shortcut3');
      expect(combined.description).toBe([shortcut1, shortcut2, shortcut3].map((s) => s.description).join(' + '));
    });
  });
});
