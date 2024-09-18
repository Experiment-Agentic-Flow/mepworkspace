import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HotkeysService } from 'angular2-hotkeys';
import { MockService } from 'ng-mocks';
import { Subject } from 'rxjs';
import { ToolHotkeyService } from '../../services/tool-hotkey.service';
import { KeyboardShortcutData, KeyboardShortcutsComponent } from './keyboard-shortcuts.component';

describe('KeyboardShortcutsComponent', () => {
  let fixture: ComponentFixture<KeyboardShortcutsComponent>;
  let component: KeyboardShortcutsComponent;
  let hotkeysService: HotkeysService;
  let toolHotkeyService: ToolHotkeyService;

  beforeEach(() => {
    hotkeysService = MockService(HotkeysService, {
      hotkeys: [],
    });
    spyOnAllFunctions(hotkeysService);

    toolHotkeyService = MockService(ToolHotkeyService, {});
    spyOnAllFunctions(toolHotkeyService);

    TestBed.configureTestingModule({
      declarations: [KeyboardShortcutsComponent],
      providers: [
        { provide: HotkeysService, useValue: hotkeysService },
        { provide: ToolHotkeyService, useValue: toolHotkeyService },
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

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  it('should call toolHotkeyService.addOrReplaceHotkey', () => {
    const comboSubject = new Subject<string>();
    const data: KeyboardShortcutData = {
      callback: () => {},
      combo$: comboSubject.asObservable(),
      description: 'ctrl+c',
    };
    createComponent([data]);

    comboSubject.next('ctrl+c');
    expect(toolHotkeyService.addOrReplaceHotkey).toHaveBeenCalled();
  });

  it('should call hotkeysService.remove when dataSource is changed', () => {
    hotkeysService.hotkeys = [{ description: 'ctrl+c' } as any];

    const comboSubject = new Subject<string>();
    const data: KeyboardShortcutData = {
      callback: () => {},
      combo$: comboSubject.asObservable(),
      description: 'ctrl+c',
    };
    createComponent([data]);

    comboSubject.complete();
    expect(hotkeysService.remove).toHaveBeenCalled();
  });

  it('should execute callback when hotkey is pressed', () => {
    let callbackCalled = false;
    const comboSubject = new Subject<string>();
    const data: KeyboardShortcutData = {
      callback: () => {
        callbackCalled = true;
      },
      combo$: comboSubject.asObservable(),
      description: 'ctrl+c',
    };
    createComponent([data]);

    comboSubject.next('ctrl+c');

    const hotKey = (toolHotkeyService.addOrReplaceHotkey as jasmine.Spy).calls.mostRecent().args[0];
    hotKey.callback(new KeyboardEvent('keydown'), 'ctrl+c');

    expect(callbackCalled).toBeTrue();
  });

  it('should prevent bubbling', () => {
    const comboSubject = new Subject<string>();
    const data: KeyboardShortcutData = {
      callback: () => {},
      combo$: comboSubject.asObservable(),
      description: 'ctrl+c',
    };
    createComponent([data]);

    comboSubject.next('ctrl+c');

    const hotKey = (toolHotkeyService.addOrReplaceHotkey as jasmine.Spy).calls.mostRecent().args[0];
    const event = new KeyboardEvent('keydown');
    const result = hotKey.callback(event, 'ctrl+c');

    expect(result).toBe(event);
    expect(event.defaultPrevented).toBeFalse();
  });

  it('should prevent bubbling for Ctrl+V', () => {
    const comboSubject = new Subject<string>();
    const data: KeyboardShortcutData = {
      callback: () => {},
      combo$: comboSubject.asObservable(),
      description: 'ctrl+v',
    };
    createComponent([data]);

    comboSubject.next('ctrl+v');

    const hotKey = (toolHotkeyService.addOrReplaceHotkey as jasmine.Spy).calls.mostRecent().args[0];
    const event = new KeyboardEvent('keydown', { ctrlKey: true, key: 'v', code: 'KeyV' });
    const result = hotKey.callback(event, 'ctrl+v');

    expect(result).toBe(event);
  });
});
