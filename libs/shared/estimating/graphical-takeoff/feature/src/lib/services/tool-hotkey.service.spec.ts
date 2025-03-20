import { TestBed } from '@angular/core/testing';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { Hotkey, HotkeysService } from 'angular2-hotkeys';
import { MockService } from 'ng-mocks';
import { ToolHotkeyService } from './tool-hotkey.service';

describe('ToolHotkeyService', () => {
  let toolHotkeyService: ToolHotkeyService;
  let hotkeysService: HotkeysService;

  beforeEach(() => {
    hotkeysService = MockService(HotkeysService, {
      hotkeys: [],
    });
    spyOnAllFunctions(hotkeysService);

    TestBed.configureTestingModule({
      providers: [{ provide: HotkeysService, useValue: hotkeysService }],
    });

    toolHotkeyService = TestBed.inject(ToolHotkeyService);
  });

  describe('addOrReplaceHotkey', () => {
    it('should remove before adding, if a hotkey with the same combo already exists', () => {
      const existingHotkey = new Hotkey('ctrl+v', () => true, undefined, 'Existing Hotkey');
      hotkeysService.hotkeys = [existingHotkey];

      const hotkeyToAdd = new Hotkey('ctrl+v', () => true, undefined, 'Hotkey To Add');
      toolHotkeyService.addOrReplaceHotkey(hotkeyToAdd);

      expect(hotkeysService.remove).toHaveBeenCalledWith(existingHotkey);
      expect(hotkeysService.add).toHaveBeenCalledWith(hotkeyToAdd);
    });

    it('should just add, if a hotkey with the same combo DOES NOT already exist', () => {
      const existingHotkey = new Hotkey('ctrl+v', () => true, undefined, 'Existing Hotkey');
      hotkeysService.hotkeys = [existingHotkey];

      const hotkeyToAdd = new Hotkey('ctrl+c', () => true, undefined, 'Hotkey To Add');
      toolHotkeyService.addOrReplaceHotkey(hotkeyToAdd);

      expect(hotkeysService.remove).not.toHaveBeenCalled();
      expect(hotkeysService.add).toHaveBeenCalledWith(hotkeyToAdd);
    });
  });

  describe('buildHotkeyBindingFromMultipleBindings', () => {
    const testCases: {
      bindings: string[];
      expected: string;
    }[] = [
      { bindings: ['ctrl', 'shift'], expected: 'ctrl+shift' },
      { bindings: ['ctrl', 'ctrl+shift'], expected: 'ctrl+shift' },
      { bindings: ['c', 'ctrl+c'], expected: 'ctrl+c' },
      { bindings: ['ctrl', 'shift', 'alt'], expected: 'ctrl+shift+alt' },
      { bindings: ['ctrl+alt', 'ctrl', 'alt+d'], expected: 'ctrl+alt+d' },
      { bindings: ['ctrl+shift+d', 'ctrl', 'alt+d'], expected: 'ctrl+shift+alt+d' },
      //
      { bindings: ['d', 'ctrl+c'], expected: undefined },
      { bindings: ['d', 'c'], expected: undefined },
      { bindings: ['ctrl+alt+f', 'ctrl', 'alt+d'], expected: undefined },
    ];
    testCases.forEach((testCase) => {
      it(`should return ${JSON.stringify(testCase.expected)} if combining [${testCase.bindings.join(', ')}]`, () => {
        const result = toolHotkeyService.buildHotkeyBindingFromMultipleBindings(testCase.bindings);

        expect(result).toBe(testCase.expected);
      });
    });
  });
});
