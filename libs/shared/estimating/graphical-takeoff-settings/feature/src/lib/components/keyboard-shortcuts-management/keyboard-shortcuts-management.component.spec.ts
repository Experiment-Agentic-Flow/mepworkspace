import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedGraphicalTakeoffSettingsFacade } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-data-access';
import { KEY_BINDING_ACTION, KeyboardShortcuts } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { KeyboardShortcutsManagementComponent } from './keyboard-shortcuts-management.component';

describe('KeyboardShortcutsManagementComponent', () => {
  let component: KeyboardShortcutsManagementComponent;
  let fixture: ComponentFixture<KeyboardShortcutsManagementComponent>;
  let featureFlagsApi: FeatureFlagsApi;
  let sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures;
  let sharedGraphicalTakeoffSettingsFacade: SharedGraphicalTakeoffSettingsFacade;

  beforeEach(async () => {
    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: jest.fn().mockReturnValue(signal(true)),
    });

    sharedGraphicalTakeoffFeatures = MockService(SharedGraphicalTakeoffFeatures, {
      addersElevation: signal(true),
    });

    sharedGraphicalTakeoffSettingsFacade = MockService(SharedGraphicalTakeoffSettingsFacade, {
      graphicalTakeoffSettings$: EMPTY,
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        FormsModule,
        ReactiveFormsModule,
      ],
      declarations: [KeyboardShortcutsManagementComponent],
      providers: [
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: SharedGraphicalTakeoffFeatures, useValue: sharedGraphicalTakeoffFeatures },
        { provide: SharedGraphicalTakeoffSettingsFacade, useValue: sharedGraphicalTakeoffSettingsFacade },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(KeyboardShortcutsManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  describe('constructor', () => {
    it('should initialize clientKeyboardShortcutsByCategory', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'addersElevation').mockImplementation(signal(true));
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_LC_AutoCount') {
          return signal(true);
        }
      });

      const serverKeyboardShortcuts = {
        ['length']: 'l',
      } as KeyboardShortcuts;
      sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
      });

      createComponent();

      expect(component.clientKeyboardShortcutsByCategory).toEqual({
        newAnnotations: {
          length: 'L',
          count: '',
          polygon: '',
          search: '',
        },
        drawings: {
          fitToWindow: '',
          nextDrawing: '',
          nextSelectedDrawing: '',
          previouslySelectedDrawing: '',
          previousDrawing: '',
          renameDrawing: '',
        },
        duringActiveTakeoff: {
          cancelRun: '',
          disconnect: '',
          polar: '',
          toggleAddersAndElevations: '',
          uncount: '',
          undo: '',
        },
        tools: {
          addToRun: '',
          copy: '',
          crosshairs: '',
          pan: '',
          paste: '',
          select: '',
          setActiveLayer: '',
          setActiveStyle: '',
        },
      });
    });

    it('should not include toggleAddersAndElevations and search from clientKeyboardShortcutsByCategory if TruEst_LC_AddersElevation and TruEst_LC_AutoCount feature flags are false', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'addersElevation').mockImplementation(signal(false));
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_LC_AutoCount') {
          return signal(false);
        }
      });
      const serverKeyboardShortcuts = {
        ['length']: 'l',
      } as KeyboardShortcuts;
      sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
      });

      createComponent();

      expect(component.clientKeyboardShortcutsByCategory).toEqual({
        newAnnotations: {
          length: 'L',
          count: '',
          polygon: '',
        },
        drawings: {
          fitToWindow: '',
          nextDrawing: '',
          nextSelectedDrawing: '',
          previouslySelectedDrawing: '',
          previousDrawing: '',
          renameDrawing: '',
        },
        duringActiveTakeoff: {
          cancelRun: '',
          disconnect: '',
          polar: '',
          uncount: '',
          undo: '',
        },
        tools: {
          addToRun: '',
          copy: '',
          crosshairs: '',
          pan: '',
          paste: '',
          select: '',
          setActiveLayer: '',
          setActiveStyle: '',
        },
      });
    });

    it('should not include toggleAddersAndElevations from clientKeyboardShortcutsByCategory if TruEst_LC_AddersElevation feature flags is false', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'addersElevation').mockImplementation(signal(false));
        if (flag === 'TruEst_LC_AutoCount') {
          return signal(true);
        }
      });
      const serverKeyboardShortcuts = {
        ['length']: 'l',
      } as KeyboardShortcuts;
      sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
      });

      createComponent();

      expect(component.clientKeyboardShortcutsByCategory).toEqual({
        newAnnotations: {
          length: 'L',
          count: '',
          polygon: '',
          search: '',
        },
        drawings: {
          fitToWindow: '',
          nextDrawing: '',
          nextSelectedDrawing: '',
          previouslySelectedDrawing: '',
          previousDrawing: '',
          renameDrawing: '',
        },
        duringActiveTakeoff: {
          cancelRun: '',
          disconnect: '',
          polar: '',
          uncount: '',
          undo: '',
        },
        tools: {
          addToRun: '',
          copy: '',
          crosshairs: '',
          pan: '',
          paste: '',
          select: '',
          setActiveLayer: '',
          setActiveStyle: '',
        },
      });
    });
    it('should not include search from clientKeyboardShortcutsByCategory if TruEst_LC_AutoCount feature flags is false', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'addersElevation').mockImplementation(signal(true));
        if (flag === 'TruEst_LC_AutoCount') {
          return signal(false);
        }
      });
      const serverKeyboardShortcuts = {
        ['length']: 'l',
      } as KeyboardShortcuts;
      sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
      });

      createComponent();

      expect(component.clientKeyboardShortcutsByCategory).toEqual({
        newAnnotations: {
          length: 'L',
          count: '',
          polygon: '',
        },
        drawings: {
          fitToWindow: '',
          nextDrawing: '',
          nextSelectedDrawing: '',
          previouslySelectedDrawing: '',
          previousDrawing: '',
          renameDrawing: '',
        },
        duringActiveTakeoff: {
          cancelRun: '',
          disconnect: '',
          polar: '',
          toggleAddersAndElevations: '',
          uncount: '',
          undo: '',
        },
        tools: {
          addToRun: '',
          copy: '',
          crosshairs: '',
          pan: '',
          paste: '',
          select: '',
          setActiveLayer: '',
          setActiveStyle: '',
        },
      });
    });
  });

  describe('onFormControlKeydown', () => {
    [
      { key: '', ctrlKey: true, shiftKey: false, altKey: false, expected: 'Control' },
      { key: 'pageup', ctrlKey: false, shiftKey: false, altKey: false, expected: 'Pageup' },
      { key: 'pagedown', ctrlKey: false, shiftKey: false, altKey: false, expected: 'Pagedown' },
      { key: '', ctrlKey: false, shiftKey: true, altKey: false, expected: 'Shift' },
      { key: '', ctrlKey: false, shiftKey: false, altKey: true, expected: 'Alt' },
      { key: 'Escape', ctrlKey: false, shiftKey: false, altKey: false, expected: 'Esc' },
      { key: 'ArrowLeft', ctrlKey: false, shiftKey: false, altKey: false, expected: 'Left' },
      { key: 'ArrowUp', ctrlKey: false, shiftKey: false, altKey: false, expected: 'Up' },
      { key: 'ArrowDown', ctrlKey: false, shiftKey: false, altKey: false, expected: 'Down' },
      { key: 'ArrowRight', ctrlKey: false, shiftKey: false, altKey: false, expected: 'Right' },
      { key: 'x', ctrlKey: true, shiftKey: false, altKey: false, expected: 'Control + X' },
      { key: '', ctrlKey: false, shiftKey: false, altKey: false, expected: '' },
      { key: '~', ctrlKey: false, shiftKey: false, altKey: false, expected: '`' },
      { key: '!', ctrlKey: false, shiftKey: false, altKey: false, expected: '1' },
      { key: '@', ctrlKey: false, shiftKey: false, altKey: false, expected: '2' },
      { key: '#', ctrlKey: false, shiftKey: false, altKey: false, expected: '3' },
      { key: '$', ctrlKey: false, shiftKey: false, altKey: false, expected: '4' },
      { key: '%', ctrlKey: false, shiftKey: false, altKey: false, expected: '5' },
      { key: '^', ctrlKey: false, shiftKey: false, altKey: false, expected: '6' },
      { key: '&', ctrlKey: false, shiftKey: false, altKey: false, expected: '7' },
      { key: '*', ctrlKey: false, shiftKey: false, altKey: false, expected: '8' },
      { key: '(', ctrlKey: false, shiftKey: false, altKey: false, expected: '9' },
      { key: ')', ctrlKey: false, shiftKey: false, altKey: false, expected: '0' },
      { key: '_', ctrlKey: false, shiftKey: false, altKey: false, expected: '-' },
      { key: '+', ctrlKey: false, shiftKey: false, altKey: false, expected: '=' },
      { key: '{', ctrlKey: false, shiftKey: false, altKey: false, expected: '[' },
      { key: '}', ctrlKey: false, shiftKey: false, altKey: false, expected: ']' },
      { key: ':', ctrlKey: false, shiftKey: false, altKey: false, expected: ';' },
      { key: '|', ctrlKey: false, shiftKey: false, altKey: false, expected: '\\' },
      { key: '<', ctrlKey: false, shiftKey: false, altKey: false, expected: ',' },
      { key: '>', ctrlKey: false, shiftKey: false, altKey: false, expected: '.' },
      { key: '?', ctrlKey: false, shiftKey: false, altKey: false, expected: '/' },
      { key: ' ', ctrlKey: false, shiftKey: false, altKey: false, expected: 'Space' },
      { key: '"', ctrlKey: false, shiftKey: false, altKey: false, expected: "'" },
    ].forEach(({ key, ctrlKey, shiftKey, altKey, expected }) => {
      it('should map the value to have first letter uppercase', () => {
        const category = 'newAnnotations';
        const keybindingLabel = 'length';
        const serverKeyboardShortcuts = {
          [keybindingLabel]: 'l',
        } as KeyboardShortcuts;
        sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$ = of({
          keyboardShortcuts: serverKeyboardShortcuts,
        });
        const keyboardEvent = {
          key,
          ctrlKey,
          shiftKey,
          altKey,
          preventDefault: () => {},
        } as KeyboardEvent;

        createComponent().onFormControlKeydown(keyboardEvent, category, keybindingLabel);

        expect(component.clientKeyboardShortcutsByCategory[category][keybindingLabel]).toBe(expected);
      });
    });
  });

  describe('save', () => {
    it('should emit server keyboardShortcuts', () => {
      let serverKeyboardShortcuts: KeyboardShortcuts = {
        [KEY_BINDING_ACTION.pan]: 'ctrl',
        [KEY_BINDING_ACTION.select]: 'pageup',
        [KEY_BINDING_ACTION.count]: 'pagedown',
        [KEY_BINDING_ACTION.length]: 'd',
        [KEY_BINDING_ACTION.polygon]: 'e',
        [KEY_BINDING_ACTION.search]: 'f',
        [KEY_BINDING_ACTION.disconnect]: 'g',
        [KEY_BINDING_ACTION.uncount]: 'h',
        [KEY_BINDING_ACTION.polar]: 'i',
        [KEY_BINDING_ACTION.undo]: 'j',
        [KEY_BINDING_ACTION.cancelRun]: 'k',
        [KEY_BINDING_ACTION.copy]: 'l',
        [KEY_BINDING_ACTION.paste]: 'm',
        [KEY_BINDING_ACTION.fitToWindow]: 'n',
        [KEY_BINDING_ACTION.crosshairs]: 'o',
        [KEY_BINDING_ACTION.addToRun]: 'p',
        [KEY_BINDING_ACTION.nextDrawing]: 'q',
        [KEY_BINDING_ACTION.previousDrawing]: 'r',
        [KEY_BINDING_ACTION.previouslySelectedDrawing]: 's',
        [KEY_BINDING_ACTION.nextSelectedDrawing]: 't',
        [KEY_BINDING_ACTION.setActiveStyle]: 'u',
        [KEY_BINDING_ACTION.setActiveLayer]: 'v',
        [KEY_BINDING_ACTION.toggleAddersAndElevations]: 'w',
        [KEY_BINDING_ACTION.renameDrawing]: 'x',
      };
      sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
      });

      createComponent();
      jest.spyOn(component.saveKeyboardShortcuts, 'emit');

      component.save();

      expect(component.saveKeyboardShortcuts.emit).toHaveBeenCalledWith({ keyboardShortcuts: serverKeyboardShortcuts });
    });

    it('should not emit server keyboardShortcuts when a key is not valid', () => {
      const serverKeyboardShortcuts = {
        [KEY_BINDING_ACTION.pan]: 'b',
        [KEY_BINDING_ACTION.select]: 'b',
        [KEY_BINDING_ACTION.count]: 'c',
        [KEY_BINDING_ACTION.length]: 'd',
        [KEY_BINDING_ACTION.polygon]: 'e',
        [KEY_BINDING_ACTION.search]: 'f',
        [KEY_BINDING_ACTION.disconnect]: 'g',
        [KEY_BINDING_ACTION.uncount]: 'h',
        [KEY_BINDING_ACTION.polar]: 'i',
        [KEY_BINDING_ACTION.undo]: 'j',
        [KEY_BINDING_ACTION.cancelRun]: 'k',
        [KEY_BINDING_ACTION.copy]: 'l',
        [KEY_BINDING_ACTION.paste]: 'm',
        [KEY_BINDING_ACTION.fitToWindow]: 'n',
        [KEY_BINDING_ACTION.crosshairs]: 'o',
        [KEY_BINDING_ACTION.addToRun]: 'p',
        [KEY_BINDING_ACTION.nextDrawing]: 'q',
        [KEY_BINDING_ACTION.previousDrawing]: 'r',
        [KEY_BINDING_ACTION.previouslySelectedDrawing]: 's',
        [KEY_BINDING_ACTION.nextSelectedDrawing]: 't',
        [KEY_BINDING_ACTION.setActiveStyle]: 'u',
        [KEY_BINDING_ACTION.setActiveLayer]: 'v',
        [KEY_BINDING_ACTION.toggleAddersAndElevations]: 'w',
        [KEY_BINDING_ACTION.renameDrawing]: 'x',
      } as KeyboardShortcuts;
      sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
      });

      createComponent();
      jest.spyOn(component.saveKeyboardShortcuts, 'emit');

      component.isKeyValid('B');
      component.save();

      expect(component.saveKeyboardShortcuts.emit).not.toHaveBeenCalled();
    });
  });

  describe('isKeyValid()', () => {
    it('should return invalid validation if entered key is a reserved key', () => {
      const serverKeyboardShortcuts = {
        [KEY_BINDING_ACTION.pan]: 'a',
        [KEY_BINDING_ACTION.select]: 'b',
        [KEY_BINDING_ACTION.count]: 'c',
        [KEY_BINDING_ACTION.length]: 'd',
        [KEY_BINDING_ACTION.polygon]: 'e',
        [KEY_BINDING_ACTION.search]: 'f',
        [KEY_BINDING_ACTION.disconnect]: 'g',
        [KEY_BINDING_ACTION.uncount]: 'h',
        [KEY_BINDING_ACTION.polar]: 'i',
        [KEY_BINDING_ACTION.undo]: 'j',
        [KEY_BINDING_ACTION.cancelRun]: 'k',
        [KEY_BINDING_ACTION.copy]: 'l',
        [KEY_BINDING_ACTION.paste]: 'm',
        [KEY_BINDING_ACTION.fitToWindow]: 'n',
        [KEY_BINDING_ACTION.crosshairs]: 'o',
        [KEY_BINDING_ACTION.addToRun]: 'p',
        [KEY_BINDING_ACTION.nextDrawing]: 'q',
        [KEY_BINDING_ACTION.previousDrawing]: 'r',
        [KEY_BINDING_ACTION.previouslySelectedDrawing]: 's',
        [KEY_BINDING_ACTION.nextSelectedDrawing]: 't',
        [KEY_BINDING_ACTION.setActiveStyle]: 'u',
        [KEY_BINDING_ACTION.setActiveLayer]: 'v',
        [KEY_BINDING_ACTION.toggleAddersAndElevations]: 'w',
        [KEY_BINDING_ACTION.renameDrawing]: 'x',
      } as KeyboardShortcuts;
      sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
      });

      createComponent().isKeyValid('Delete');

      expect(component.invalidKeys.size).toBe(1);
    });
    it('should return invalid validation if entered key is a duplicate ', () => {
      const keyboardShortcuts = {
        [KEY_BINDING_ACTION.pan]: 'b',
        [KEY_BINDING_ACTION.select]: 'b',
        [KEY_BINDING_ACTION.count]: 'c',
        [KEY_BINDING_ACTION.length]: 'd',
        [KEY_BINDING_ACTION.polygon]: 'e',
        [KEY_BINDING_ACTION.search]: 'f',
        [KEY_BINDING_ACTION.disconnect]: 'g',
        [KEY_BINDING_ACTION.uncount]: 'h',
        [KEY_BINDING_ACTION.polar]: 'i',
        [KEY_BINDING_ACTION.undo]: 'j',
        [KEY_BINDING_ACTION.cancelRun]: 'k',
        [KEY_BINDING_ACTION.copy]: 'l',
        [KEY_BINDING_ACTION.paste]: 'm',
        [KEY_BINDING_ACTION.fitToWindow]: 'n',
        [KEY_BINDING_ACTION.crosshairs]: 'o',
        [KEY_BINDING_ACTION.addToRun]: 'p',
        [KEY_BINDING_ACTION.nextDrawing]: 'q',
        [KEY_BINDING_ACTION.previousDrawing]: 'r',
        [KEY_BINDING_ACTION.previouslySelectedDrawing]: 's',
        [KEY_BINDING_ACTION.nextSelectedDrawing]: 't',
        [KEY_BINDING_ACTION.setActiveStyle]: 'u',
        [KEY_BINDING_ACTION.setActiveLayer]: 'v',
        [KEY_BINDING_ACTION.toggleAddersAndElevations]: 'w',
        [KEY_BINDING_ACTION.renameDrawing]: 'x',
      } as KeyboardShortcuts;
      sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$ = of({
        keyboardShortcuts: keyboardShortcuts,
      });

      createComponent();
      component.isKeyValid('B');

      expect(component.invalidKeys.size).toBe(1);
    });

    it('should return valid validation', () => {
      const keyboardShortcuts = {
        [KEY_BINDING_ACTION.pan]: 'a',
        [KEY_BINDING_ACTION.select]: 'b',
        [KEY_BINDING_ACTION.count]: 'c',
        [KEY_BINDING_ACTION.length]: 'd',
        [KEY_BINDING_ACTION.polygon]: 'e',
        [KEY_BINDING_ACTION.search]: 'f',
        [KEY_BINDING_ACTION.disconnect]: 'g',
        [KEY_BINDING_ACTION.uncount]: 'h',
        [KEY_BINDING_ACTION.polar]: 'i',
        [KEY_BINDING_ACTION.undo]: 'j',
        [KEY_BINDING_ACTION.cancelRun]: 'k',
        [KEY_BINDING_ACTION.copy]: 'l',
        [KEY_BINDING_ACTION.paste]: 'm',
        [KEY_BINDING_ACTION.fitToWindow]: 'n',
        [KEY_BINDING_ACTION.crosshairs]: 'o',
        [KEY_BINDING_ACTION.addToRun]: 'p',
        [KEY_BINDING_ACTION.nextDrawing]: 'q',
        [KEY_BINDING_ACTION.previousDrawing]: 'r',
        [KEY_BINDING_ACTION.previouslySelectedDrawing]: 's',
        [KEY_BINDING_ACTION.nextSelectedDrawing]: 't',
        [KEY_BINDING_ACTION.setActiveStyle]: 'u',
        [KEY_BINDING_ACTION.setActiveLayer]: 'v',
        [KEY_BINDING_ACTION.toggleAddersAndElevations]: 'w',
        [KEY_BINDING_ACTION.renameDrawing]: 'x',
      } as KeyboardShortcuts;
      sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$ = of({
        keyboardShortcuts: keyboardShortcuts,
      });

      createComponent();
      component.isKeyValid('B');

      expect(component.invalidKeys.size).toBe(0);
    });
  });

  describe('cancel', () => {
    it('should reset the key shortcuts to the previous one', () => {
      const serverKeyboardShortcuts = {
        [KEY_BINDING_ACTION.count]: 'c',
      } as KeyboardShortcuts;
      sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
      });

      const keyboardEvent = {
        key: 'a',
        ctrlKey: false,
        shiftKey: false,
        altKey: false,
        preventDefault: () => {},
      } as KeyboardEvent;

      const category = 'newAnnotations';
      const keybindingLabel = 'count';

      createComponent().onFormControlKeydown(keyboardEvent, category, keybindingLabel);
      expect(component.clientKeyboardShortcutsByCategory[category][keybindingLabel]).toStrictEqual('A');

      component.cancel();
      expect(component.clientKeyboardShortcutsByCategory[category][keybindingLabel]).toStrictEqual('C');
    });
  });

  describe('restoreToDefaults', () => {
    it('should call restore the shortcuts to the default ones', () => {
      const serverKeyboardShortcuts = {
        [KEY_BINDING_ACTION.count]: 'd',
      } as KeyboardShortcuts;
      sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
      });

      const defaultKeyboardShortcuts = {
        [KEY_BINDING_ACTION.count]: 'c',
      } as KeyboardShortcuts;
      sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$ = of(defaultKeyboardShortcuts);

      createComponent().restoreToDefaults();

      expect(component.clientKeyboardShortcutsByCategory['newAnnotations']['count']).toStrictEqual('C');
    });
  });

  describe('showPlaceholder', () => {
    it('should clear the input value if it matches the current shortcut', () => {
      const inputElement = document.createElement('input');
      inputElement.value = 'L';
      const event = {
        target: inputElement as EventTarget,
      } as FocusEvent;

      const serverKeyboardShortcuts = {
        [KEY_BINDING_ACTION.length]: 'l',
      } as KeyboardShortcuts;
      sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
      });

      const category = 'newAnnotations';
      const keybindingLabel = 'length';

      createComponent().showPlaceholder(event, category, keybindingLabel);

      expect(inputElement.value).toBe('');
    });
  });

  describe('hidePlaceholder', () => {
    it('should set the input value from client keyboard shortcuts', () => {
      const inputElement = document.createElement('input');
      inputElement.value = '';
      const event = {
        target: inputElement as EventTarget,
      } as FocusEvent;

      const serverKeyboardShortcuts = {
        [KEY_BINDING_ACTION.length]: 'l',
      } as KeyboardShortcuts;
      sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
      });

      const category = 'newAnnotations';
      const keybindingLabel = 'length';

      createComponent().hidePlaceholder(event, category, keybindingLabel);

      expect(inputElement.value).toBe('L');
    });
  });
});
