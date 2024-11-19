import { TestBed } from '@angular/core/testing';
import { KEY_BINDING_ACTION } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { Hotkey, HotkeysService } from 'angular2-hotkeys';
import { MockService } from 'ng-mocks';
import { ToolHotkeyService } from './tool-hotkey.service';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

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

  describe('getHotkeyBindingFromTool', () => {
    describe('if tool defines hotkey', () => {
      it('should get return the hotkey binding from given keybindings', () => {
        const result = toolHotkeyService.getHotkeyBindingFromTool(
          {
            hotkey: KEY_BINDING_ACTION.copy,
          },
          {
            addToRun: 'a',
            copy: 'ctrl+c',
          }
        );

        expect(result).toBe('ctrl+c');
      });
    });

    describe('if tool defines hotkeysCombo', () => {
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
          const hotkeysCombo = [KEY_BINDING_ACTION.polar, KEY_BINDING_ACTION.uncount, KEY_BINDING_ACTION.disconnect];
          hotkeysCombo.length = testCase.bindings.length;
          const result = toolHotkeyService.getHotkeyBindingFromTool(
            {
              hotkeysCombo,
            },
            {
              polar: testCase.bindings[0],
              uncount: testCase.bindings[1],
              disconnect: testCase.bindings[2],
            }
          );

          expect(result).toBe(testCase.expected);
        });
      });
    });

    it('should return undefined if tool does not define hotkeys or hotkeysCombo', () => {
      const result = toolHotkeyService.getHotkeyBindingFromTool(
        {},
        {
          addToRun: 'a',
          copy: 'ctrl+c',
        }
      );
      expect(result).toBe(undefined);
    });
  });
});
