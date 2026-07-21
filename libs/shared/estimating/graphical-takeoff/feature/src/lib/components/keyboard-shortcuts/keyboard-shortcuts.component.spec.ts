import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ExtendedKeyboardEvent, Hotkey, HotkeysService } from 'angular2-hotkeys';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { ToolHotkeyService } from '../../services/tool-hotkey.service';
import { KeyboardShortcutData, KeyboardShortcutsComponent } from './keyboard-shortcuts.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('KeyboardShortcutsComponent', () => {
  let fixture: ComponentFixture<KeyboardShortcutsComponent>;
  let component: KeyboardShortcutsComponent;
  let hotkeysService: HotkeysService;
  let toolHotkeyService: ToolHotkeyService;

  beforeEach(() => {
    const hotkeys = [];
    hotkeysService = MockService(HotkeysService, {
      get hotkeys() {
        return [...hotkeys];
      },
    });
    spyOnAllFunctions(hotkeysService);
    (hotkeysService.add as jest.Mock).mockImplementation((hotkey) => {
      hotkeys.push(hotkey);
    });
    (hotkeysService.remove as jest.Mock).mockImplementation((hotkey) => {
      const index = hotkeys.indexOf(hotkey);
      if (index !== -1) {
        hotkeys.splice(index, 1);
      }
    });

    toolHotkeyService = MockService(ToolHotkeyService, {});
    spyOnAllFunctions(toolHotkeyService);
    (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mockImplementation((hotkey) => {
      hotkeysService.add(hotkey);
    });

    TestBed.configureTestingModule({
      declarations: [KeyboardShortcutsComponent],
      providers: [
        { provide: HotkeysService, useValue: hotkeysService },
        { provide: ToolHotkeyService, useValue: toolHotkeyService },
        provideZoneChangeDetection(),
      ],
    });
  });

  function createComponent(dataSource: KeyboardShortcutData[] = []): KeyboardShortcutsComponent {
    fixture = TestBed.createComponent(KeyboardShortcutsComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('dataSource', dataSource);
    fixture.detectChanges();

    return component;
  }

  it('should add initial hotkeys from dataSource', () => {
    const callback = jest.fn();
    const data: KeyboardShortcutData = {
      callback,
      combo$: of('ctrl+c'),
      description: 'copy',
    };
    createComponent([data]);

    expect(toolHotkeyService.addOrReplaceHotkey).toHaveBeenCalled();

    const hotKey: Hotkey = (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mock.calls[
      (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mock.calls.length - 1
    ][0];
    hotKey.callback(new KeyboardEvent('keydown'), 'ctrl+c');
    expect(callback).toHaveBeenCalled();
  });

  it('should not add initial hotkeys from dataSource if combo is undefined', () => {
    const callback = jest.fn();
    const data: KeyboardShortcutData = {
      callback,
      combo$: of(undefined),
      description: 'copy',
    };
    createComponent([data]);

    expect(toolHotkeyService.addOrReplaceHotkey).not.toHaveBeenCalled();
  });

  it('should replace hotkeys when combo changes', () => {
    const callback = jest.fn();
    const combo$ = new BehaviorSubject<string>('ctrl+shift+c');
    const data: KeyboardShortcutData = {
      callback,
      combo$,
      description: 'copy',
    };
    createComponent([data]);

    const hotkey1: Hotkey = (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mock.calls[
      (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mock.calls.length - 1
    ][0];

    combo$.next('ctrl+c');

    expect(hotkeysService.remove).toHaveBeenCalledWith(hotkey1);

    const hotKey2: Hotkey = (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mock.calls[
      (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mock.calls.length - 1
    ][0];
    hotKey2.callback(new KeyboardEvent('keydown'), 'ctrl+c');
    expect(callback).toHaveBeenCalled();
  });

  it('should replace hotkeys when input changes', () => {
    const callback = jest.fn();
    const combo$ = new BehaviorSubject<string>('ctrl+shift+c');
    const data: KeyboardShortcutData = {
      callback,
      combo$,
      description: 'copy',
    };
    createComponent([data]);

    const hotkey1: Hotkey = (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mock.calls[
      (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mock.calls.length - 1
    ][0];

    const newCombo$ = new BehaviorSubject<string>('ctrl+c');
    fixture.componentRef.setInput('dataSource', [{ ...data, combo$: newCombo$ }]);
    fixture.detectChanges();

    expect(hotkeysService.remove).toHaveBeenCalledWith(hotkey1);

    const hotKey2: Hotkey = (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mock.calls[
      (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mock.calls.length - 1
    ][0];
    hotKey2.callback(new KeyboardEvent('keydown'), 'ctrl+c');
    expect(callback).toHaveBeenCalled();
  });

  it('should unsubscribe from combo$ when input changes', () => {
    const combo$ = new BehaviorSubject<string>('ctrl+shift+c');
    const data: KeyboardShortcutData = {
      callback: () => {},
      combo$,
      description: 'copy',
    };
    createComponent([data]);

    fixture.componentRef.setInput('dataSource', []);
    fixture.detectChanges();

    (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mockReset();
    combo$.next('ctrl+c');

    expect(toolHotkeyService.addOrReplaceHotkey).not.toHaveBeenCalled();
  });

  it('should unsubscribe from combo$ when component is destroyed', () => {
    const combo$ = new BehaviorSubject<string>('ctrl+shift+c');
    const data: KeyboardShortcutData = {
      callback: () => {},
      combo$,
      description: 'copy',
    };
    createComponent([data]);

    fixture.destroy();

    (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mockReset();
    combo$.next('ctrl+c');

    expect(toolHotkeyService.addOrReplaceHotkey).not.toHaveBeenCalled();
  });

  it('should pass allowIn to the Hotkey when provided', () => {
    const data: KeyboardShortcutData = {
      callback: jest.fn(),
      combo$: of('ctrl+f'),
      description: 'search text',
      allowIn: ['INPUT'],
    };
    createComponent([data]);

    const hotkey: Hotkey = (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mock.calls[
      (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mock.calls.length - 1
    ][0];
    expect(hotkey.allowIn).toEqual(['INPUT']);
  });

  it('should set allowIn with [] on the Hotkey when not provided', () => {
    const data: KeyboardShortcutData = {
      callback: jest.fn(),
      combo$: of('ctrl+c'),
      description: 'copy',
    };
    createComponent([data]);

    const hotkey: Hotkey = (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mock.calls[
      (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mock.calls.length - 1
    ][0];
    expect(hotkey.allowIn).toStrictEqual([]);
  });

  it('should not prevent bubbling if the keybindings are Ctrl + V', () => {
    const ctrlVData: KeyboardShortcutData = {
      callback: () => {},
      combo$: of('ctrl+v'),
      description: 'paste',
    };
    const otherData: KeyboardShortcutData = {
      callback: () => {},
      combo$: of('other'),
      description: 'other',
    };
    createComponent([ctrlVData, otherData]);

    const hotkeyAddCalls = (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mock.calls;
    expect(hotkeyAddCalls.length).toBe(2);

    const ctrlVHotkey = hotkeyAddCalls[0][0] as Hotkey;
    const ctrlVEvent = { code: 'KeyV', ctrlKey: true, returnValue: undefined } as ExtendedKeyboardEvent;
    ctrlVHotkey.callback(ctrlVEvent, '');
    expect(ctrlVEvent.returnValue).toBeUndefined(); // bubbling not prevented

    const otherHotkey = hotkeyAddCalls[0][0] as Hotkey;
    const otherEvent = { code: 'KeyM', ctrlKey: false, returnValue: undefined } as ExtendedKeyboardEvent;
    otherHotkey.callback(otherEvent, '');
    expect(otherEvent.returnValue).toBe(false); // bubbling prevented
  });

  it('should not prevent bubbling when target tag is in allowIn', () => {
    const data: KeyboardShortcutData = {
      callback: jest.fn(),
      combo$: of('a'),
      description: 'allow input typing',
      allowIn: ['INPUT'],
    };
    createComponent([data]);

    const hotkey: Hotkey = (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mock.calls[
      (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mock.calls.length - 1
    ][0];

    const event = {
      code: 'KeyA',
      ctrlKey: false,
      returnValue: true,
      target: { tagName: 'input' } as any,
    } as ExtendedKeyboardEvent;

    hotkey.callback(event, 'a');

    expect(event.returnValue).toBeTrue();
  });

  it('should prevent bubbling when target tag is not in allowIn', () => {
    const data: KeyboardShortcutData = {
      callback: jest.fn(),
      combo$: of('a'),
      description: 'block non allowed tag',
      allowIn: ['INPUT'],
    };
    createComponent([data]);

    const hotkey: Hotkey = (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mock.calls[
      (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mock.calls.length - 1
    ][0];

    const event = {
      code: 'KeyA',
      ctrlKey: false,
      returnValue: undefined,
      target: { tagName: 'div' } as any,
    } as ExtendedKeyboardEvent;

    hotkey.callback(event, 'a');

    expect(event.returnValue).toBe(false);
  });

  it('should prevent bubbling when allowIn is an empty array', () => {
    const data: KeyboardShortcutData = {
      callback: jest.fn(),
      combo$: of('a'),
      description: 'empty allowIn should not bypass prevention',
      allowIn: [],
    };
    createComponent([data]);

    const hotkey: Hotkey = (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mock.calls[
      (toolHotkeyService.addOrReplaceHotkey as jest.Mock).mock.calls.length - 1
    ][0];

    const event = {
      code: 'KeyA',
      ctrlKey: false,
      returnValue: undefined,
      target: { tagName: 'input' } as any,
    } as ExtendedKeyboardEvent;

    hotkey.callback(event, 'a');

    expect(event.returnValue).toBe(false);
  });
});
