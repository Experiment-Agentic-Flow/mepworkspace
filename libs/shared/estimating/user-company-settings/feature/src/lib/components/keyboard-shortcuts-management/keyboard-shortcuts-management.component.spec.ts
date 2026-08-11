import { signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedUserCompanySettingsFacade } from '@hcworkspace/shared/estimating/user-company-settings/data-access';
import {
  KeyboardShortcutTriggerOption,
  KEY_BINDING_ACTION,
  KeyboardShortcuts,
} from '@hcworkspace/shared/estimating/user-company-settings/model';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { KeyboardShortcutsManagementComponent } from './keyboard-shortcuts-management.component';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';

describe('KeyboardShortcutsManagementComponent', () => {
  let component: KeyboardShortcutsManagementComponent;
  let fixture: ComponentFixture<KeyboardShortcutsManagementComponent>;
  let featureFlagsApi: FeatureFlagsApi;
  let sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures;
  let sharedUserCompanySettingsFacade: SharedUserCompanySettingsFacade;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;

  beforeEach(async () => {
    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: jest.fn().mockReturnValue(signal(true)),
    });

    sharedUserCompanySettingsFacade = MockService(SharedUserCompanySettingsFacade, {
      userCompanySettings$: EMPTY,
    });

    sharedGraphicalTakeoffFeatures = MockService(SharedGraphicalTakeoffFeatures, {
      addersElevation: signal(true),
      areaTool: signal(false),
      debugPanel: signal(true),
      mergeSplit: signal(false),
      multiPage: signal(true),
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
        { provide: SharedUserCompanySettingsFacade, useValue: sharedUserCompanySettingsFacade },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        provideZoneChangeDetection(),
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

  const keyboardShortcutsPreferences = {
    [KEY_BINDING_ACTION.pan]: '',
    [KEY_BINDING_ACTION.select]: '',
    [KEY_BINDING_ACTION.count]: '',
    [KEY_BINDING_ACTION.length]: '',
    [KEY_BINDING_ACTION.polygon]: '',
    [KEY_BINDING_ACTION.search]: '',
    [KEY_BINDING_ACTION.disconnect]: '',
    [KEY_BINDING_ACTION.uncount]: '',
    [KEY_BINDING_ACTION.polar]: '',
    [KEY_BINDING_ACTION.undo]: '',
    [KEY_BINDING_ACTION.cancelRun]: '',
    [KEY_BINDING_ACTION.copy]: '',
    [KEY_BINDING_ACTION.paste]: '',
    [KEY_BINDING_ACTION.fitToWindow]: '',
    [KEY_BINDING_ACTION.crosshairs]: '',
    [KEY_BINDING_ACTION.addToRun]: '',
    [KEY_BINDING_ACTION.nextDrawing]: '',
    [KEY_BINDING_ACTION.previousDrawing]: '',
    [KEY_BINDING_ACTION.previouslySelectedDrawing]: '',
    [KEY_BINDING_ACTION.nextSelectedDrawing]: '',
    [KEY_BINDING_ACTION.setActiveStyle]: '',
    [KEY_BINDING_ACTION.setActiveLayer]: '',
    [KEY_BINDING_ACTION.toggleAddersAndElevations]: '',
    [KEY_BINDING_ACTION.renameDrawing]: '',
    [KEY_BINDING_ACTION.lineHighlighter]: '',
    [KEY_BINDING_ACTION.freehandHighlighter]: '',
    [KEY_BINDING_ACTION.note]: '',
    [KEY_BINDING_ACTION.arrow]: '',
    [KEY_BINDING_ACTION.rectangle]: '',
    [KEY_BINDING_ACTION.circle]: '',
    [KEY_BINDING_ACTION.rectangularWorkspace]: '',
    [KEY_BINDING_ACTION.polygonWorkspace]: '',
    [KEY_BINDING_ACTION.actualSize]: '',
  } as KeyboardShortcuts;

  describe('constructor', () => {
    it('should initialize clientKeyboardShortcutsByCategory', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'addersElevation').mockImplementation(signal(true));
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_LC_AutoCount') return signal(true);
        if (flag === 'TruEst_LC_2DCanvas_TextSearch') return signal(true);
        return signal(false);
      });

      const serverKeyboardShortcuts = {
        ['length']: { key: 'l', triggerOption: KeyboardShortcutTriggerOption.press },
      } as KeyboardShortcuts;
      sharedUserCompanySettingsFacade.userCompanySettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
      });

      createComponent();

      expect(component.clientKeyboardShortcutsByCategory).toEqual({
        newAnnotations: {
          rectangularWorkspace: { key: '', triggerOption: '' },
          polygonWorkspace: { key: '', triggerOption: '' },
          length: { key: 'L', triggerOption: KeyboardShortcutTriggerOption.press },
          count: { key: '', triggerOption: '' },
          search: { key: '', triggerOption: '' },
          polygon: { key: '', triggerOption: '' },
          lineHighlighter: { key: '', triggerOption: '' },
          freehandHighlighter: { key: '', triggerOption: '' },
          note: { key: '', triggerOption: '' },
          arrow: { key: '', triggerOption: '' },
          rectangle: { key: '', triggerOption: '' },
          circle: { key: '', triggerOption: '' },
          pen: { key: '', triggerOption: '' },
          dimension: { key: '', triggerOption: '' },
        },
        duringActiveTakeoff: {
          polar: { key: '', triggerOption: '' },
          uncount: { key: '', triggerOption: '' },
          disconnect: { key: '', triggerOption: '' },
          toggleAddersAndElevations: { key: '', triggerOption: '' },
          undo: { key: '', triggerOption: '' },
          cancelRun: { key: '', triggerOption: '' },
        },
        drawings: {
          nextDrawing: { key: '', triggerOption: '' },
          previousDrawing: { key: '', triggerOption: '' },
          previouslySelectedDrawing: { key: '', triggerOption: '' },
          nextSelectedDrawing: { key: '', triggerOption: '' },
          renameDrawing: { key: '', triggerOption: '' },
          actualSize: { key: '', triggerOption: '' },
          fitToWindow: { key: '', triggerOption: '' },
        },
        tools: {
          pan: { key: '', triggerOption: '' },
          select: { key: '', triggerOption: '' },
          copy: { key: '', triggerOption: '' },
          paste: { key: '', triggerOption: '' },
          addToRun: { key: '', triggerOption: '' },
          setActiveLayer: { key: '', triggerOption: '' },
          setActiveStyle: { key: '', triggerOption: '' },
          crosshairs: { key: '', triggerOption: '' },
          textSearch: { key: '', triggerOption: '' },
        },
      });
    });

    it('should not include toggleAddersAndElevations and search from clientKeyboardShortcutsByCategory if TruEst_LC_AddersElevation and TruEst_LC_AutoCount feature flags are false', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'addersElevation').mockImplementation(signal(false));
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_LC_AutoCount') return signal(false);
        if (flag === 'TruEst_LC_2DCanvas_TextSearch') return signal(false);
        return signal(false);
      });
      const serverKeyboardShortcuts = {
        ['length']: { key: 'l', triggerOption: KeyboardShortcutTriggerOption.press },
      } as KeyboardShortcuts;
      sharedUserCompanySettingsFacade.userCompanySettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
      });

      createComponent();

      expect(component.clientKeyboardShortcutsByCategory).toEqual({
        newAnnotations: {
          rectangularWorkspace: { key: '', triggerOption: '' },
          polygonWorkspace: { key: '', triggerOption: '' },
          length: { key: 'L', triggerOption: KeyboardShortcutTriggerOption.press },
          count: { key: '', triggerOption: '' },
          polygon: { key: '', triggerOption: '' },
          lineHighlighter: { key: '', triggerOption: '' },
          freehandHighlighter: { key: '', triggerOption: '' },
          note: { key: '', triggerOption: '' },
          arrow: { key: '', triggerOption: '' },
          rectangle: { key: '', triggerOption: '' },
          circle: { key: '', triggerOption: '' },
          pen: { key: '', triggerOption: '' },
          dimension: { key: '', triggerOption: '' },
        },
        duringActiveTakeoff: {
          polar: { key: '', triggerOption: '' },
          uncount: { key: '', triggerOption: '' },
          disconnect: { key: '', triggerOption: '' },
          undo: { key: '', triggerOption: '' },
          cancelRun: { key: '', triggerOption: '' },
        },
        drawings: {
          nextDrawing: { key: '', triggerOption: '' },
          previousDrawing: { key: '', triggerOption: '' },
          previouslySelectedDrawing: { key: '', triggerOption: '' },
          nextSelectedDrawing: { key: '', triggerOption: '' },
          renameDrawing: { key: '', triggerOption: '' },
          actualSize: { key: '', triggerOption: '' },
          fitToWindow: { key: '', triggerOption: '' },
        },
        tools: {
          pan: { key: '', triggerOption: '' },
          select: { key: '', triggerOption: '' },
          copy: { key: '', triggerOption: '' },
          paste: { key: '', triggerOption: '' },
          addToRun: { key: '', triggerOption: '' },
          setActiveLayer: { key: '', triggerOption: '' },
          setActiveStyle: { key: '', triggerOption: '' },
          crosshairs: { key: '', triggerOption: '' },
        },
      });
    });

    it('should not include toggleAddersAndElevations from clientKeyboardShortcutsByCategory if TruEst_LC_AddersElevation feature flags is false', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'addersElevation').mockImplementation(signal(false));
        if (flag === 'TruEst_LC_AutoCount') return signal(true);
        if (flag === 'TruEst_LC_2DCanvas_TextSearch') return signal(false);
        return signal(false);
      });
      const serverKeyboardShortcuts = {
        ['length']: { key: 'l', triggerOption: KeyboardShortcutTriggerOption.press },
      } as KeyboardShortcuts;
      sharedUserCompanySettingsFacade.userCompanySettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
      });

      createComponent();

      expect(component.clientKeyboardShortcutsByCategory).toEqual({
        newAnnotations: {
          rectangularWorkspace: { key: '', triggerOption: '' },
          polygonWorkspace: { key: '', triggerOption: '' },
          length: { key: 'L', triggerOption: KeyboardShortcutTriggerOption.press },
          count: { key: '', triggerOption: '' },
          search: { key: '', triggerOption: '' },
          polygon: { key: '', triggerOption: '' },
          lineHighlighter: { key: '', triggerOption: '' },
          freehandHighlighter: { key: '', triggerOption: '' },
          note: { key: '', triggerOption: '' },
          arrow: { key: '', triggerOption: '' },
          rectangle: { key: '', triggerOption: '' },
          circle: { key: '', triggerOption: '' },
          pen: { key: '', triggerOption: '' },
          dimension: { key: '', triggerOption: '' },
        },
        duringActiveTakeoff: {
          polar: { key: '', triggerOption: '' },
          uncount: { key: '', triggerOption: '' },
          disconnect: { key: '', triggerOption: '' },
          undo: { key: '', triggerOption: '' },
          cancelRun: { key: '', triggerOption: '' },
        },
        drawings: {
          nextDrawing: { key: '', triggerOption: '' },
          previousDrawing: { key: '', triggerOption: '' },
          previouslySelectedDrawing: { key: '', triggerOption: '' },
          nextSelectedDrawing: { key: '', triggerOption: '' },
          renameDrawing: { key: '', triggerOption: '' },
          actualSize: { key: '', triggerOption: '' },
          fitToWindow: { key: '', triggerOption: '' },
        },
        tools: {
          pan: { key: '', triggerOption: '' },
          select: { key: '', triggerOption: '' },
          copy: { key: '', triggerOption: '' },
          paste: { key: '', triggerOption: '' },
          addToRun: { key: '', triggerOption: '' },
          setActiveLayer: { key: '', triggerOption: '' },
          setActiveStyle: { key: '', triggerOption: '' },
          crosshairs: { key: '', triggerOption: '' },
        },
      });
    });
    it('should not include search from clientKeyboardShortcutsByCategory if TruEst_LC_AutoCount feature flags is false', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'addersElevation').mockImplementation(signal(true));
        if (flag === 'TruEst_LC_AutoCount') return signal(false);
        if (flag === 'TruEst_LC_2DCanvas_TextSearch') return signal(false);
        return signal(false);
      });
      const serverKeyboardShortcuts = {
        ['length']: { key: 'l', triggerOption: KeyboardShortcutTriggerOption.press },
      } as KeyboardShortcuts;
      sharedUserCompanySettingsFacade.userCompanySettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
      });

      createComponent();

      expect(component.clientKeyboardShortcutsByCategory).toEqual({
        newAnnotations: {
          rectangularWorkspace: { key: '', triggerOption: '' },
          polygonWorkspace: { key: '', triggerOption: '' },
          length: { key: 'L', triggerOption: KeyboardShortcutTriggerOption.press },
          count: { key: '', triggerOption: '' },
          polygon: { key: '', triggerOption: '' },
          lineHighlighter: { key: '', triggerOption: '' },
          freehandHighlighter: { key: '', triggerOption: '' },
          note: { key: '', triggerOption: '' },
          arrow: { key: '', triggerOption: '' },
          rectangle: { key: '', triggerOption: '' },
          circle: { key: '', triggerOption: '' },
          pen: { key: '', triggerOption: '' },
          dimension: { key: '', triggerOption: '' },
        },
        duringActiveTakeoff: {
          polar: { key: '', triggerOption: '' },
          uncount: { key: '', triggerOption: '' },
          disconnect: { key: '', triggerOption: '' },
          toggleAddersAndElevations: { key: '', triggerOption: '' },
          undo: { key: '', triggerOption: '' },
          cancelRun: { key: '', triggerOption: '' },
        },
        drawings: {
          nextDrawing: { key: '', triggerOption: '' },
          previousDrawing: { key: '', triggerOption: '' },
          previouslySelectedDrawing: { key: '', triggerOption: '' },
          nextSelectedDrawing: { key: '', triggerOption: '' },
          renameDrawing: { key: '', triggerOption: '' },
          actualSize: { key: '', triggerOption: '' },
          fitToWindow: { key: '', triggerOption: '' },
        },
        tools: {
          pan: { key: '', triggerOption: '' },
          select: { key: '', triggerOption: '' },
          copy: { key: '', triggerOption: '' },
          paste: { key: '', triggerOption: '' },
          addToRun: { key: '', triggerOption: '' },
          setActiveLayer: { key: '', triggerOption: '' },
          setActiveStyle: { key: '', triggerOption: '' },
          crosshairs: { key: '', triggerOption: '' },
        },
      });
    });

    it('should include textSearch in tools when TruEst_LC_2DCanvas_TextSearch is enabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_LC_AutoCount') return signal(true);
        if (flag === 'TruEst_LC_2DCanvas_TextSearch') return signal(true);
        return signal(false);
      });
      sharedUserCompanySettingsFacade.userCompanySettings$ = of({ keyboardShortcuts: {} as KeyboardShortcuts });

      createComponent();

      expect(component.clientKeyboardShortcutsByCategory.tools).toHaveProperty('textSearch');
    });

    it('should not include textSearch in tools when TruEst_LC_2DCanvas_TextSearch is disabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_LC_AutoCount') return signal(true);
        if (flag === 'TruEst_LC_2DCanvas_TextSearch') return signal(false);
        return signal(false);
      });
      sharedUserCompanySettingsFacade.userCompanySettings$ = of({ keyboardShortcuts: {} as KeyboardShortcuts });

      createComponent();

      expect(component.clientKeyboardShortcutsByCategory.tools).not.toHaveProperty('textSearch');
    });

    it('should populate triggerOption for uncount as holdKeys when server settings use hold', () => {
      sharedUserCompanySettingsFacade.userCompanySettings$ = of({
        keyboardShortcuts: {
          [KEY_BINDING_ACTION.uncount]: { key: 'shift', triggerOption: KeyboardShortcutTriggerOption.hold },
        } as KeyboardShortcuts,
      });

      createComponent();

      expect(component.clientKeyboardShortcutsByCategory.duringActiveTakeoff.uncount.triggerOption).toBe(
        KeyboardShortcutTriggerOption.hold
      );

      component.onTriggerOptionChange({ value: KeyboardShortcutTriggerOption.press }, 'duringActiveTakeoff', 'uncount');

      expect(component.clientKeyboardShortcutsByCategory.duringActiveTakeoff.uncount.triggerOption).toBe(
        KeyboardShortcutTriggerOption.press
      );
    });

    it('should populate triggerOption for disconnect as holdKeys when server settings use hold', () => {
      sharedUserCompanySettingsFacade.userCompanySettings$ = of({
        keyboardShortcuts: {
          [KEY_BINDING_ACTION.disconnect]: { key: 'g', triggerOption: KeyboardShortcutTriggerOption.hold },
        } as KeyboardShortcuts,
      });

      createComponent();

      expect(component.clientKeyboardShortcutsByCategory.duringActiveTakeoff.disconnect.triggerOption).toBe(
        KeyboardShortcutTriggerOption.hold
      );

      component.onTriggerOptionChange(
        { value: KeyboardShortcutTriggerOption.press },
        'duringActiveTakeoff',
        'disconnect'
      );

      expect(component.clientKeyboardShortcutsByCategory.duringActiveTakeoff.disconnect.triggerOption).toBe(
        KeyboardShortcutTriggerOption.press
      );
    });

    it('should populate triggerOption for length as pressKeys when server settings use press', () => {
      sharedUserCompanySettingsFacade.userCompanySettings$ = of({
        keyboardShortcuts: {
          [KEY_BINDING_ACTION.length]: { key: 'l', triggerOption: KeyboardShortcutTriggerOption.press },
        } as KeyboardShortcuts,
      });

      createComponent();

      expect(component.clientKeyboardShortcutsByCategory.newAnnotations.length.triggerOption).toBe(
        KeyboardShortcutTriggerOption.press
      );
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
        sharedUserCompanySettingsFacade.userCompanySettings$ = of({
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

        expect(component.clientKeyboardShortcutsByCategory[category][keybindingLabel].key).toBe(expected);
      });
    });
  });

  describe('save', () => {
    it('should emit server keyboardShortcuts', () => {
      let serverKeyboardShortcuts: KeyboardShortcuts = {
        [KEY_BINDING_ACTION.pan]: { key: 'p', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.select]: { key: 's', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.rectangularWorkspace]: {
          key: 'alt+shift+w',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
        [KEY_BINDING_ACTION.polygonWorkspace]: {
          key: 'alt+shift+p',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
        [KEY_BINDING_ACTION.count]: { key: 'c', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.length]: { key: 'l', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.polygon]: { key: 'a', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.search]: { key: 'f', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.disconnect]: { key: 'g', triggerOption: KeyboardShortcutTriggerOption.hold },
        [KEY_BINDING_ACTION.uncount]: { key: 'shift', triggerOption: KeyboardShortcutTriggerOption.hold },
        [KEY_BINDING_ACTION.polar]: { key: 'ctrl', triggerOption: KeyboardShortcutTriggerOption.hold },
        [KEY_BINDING_ACTION.undo]: { key: 'ctrl+z', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.cancelRun]: { key: 'esc', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.copy]: { key: 'ctrl+c', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.paste]: { key: 'ctrl+v', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.fitToWindow]: {
          key: 'ctrl+0',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
        [KEY_BINDING_ACTION.crosshairs]: { key: 'h', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.addToRun]: {
          key: 'ctrl+a',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
        [KEY_BINDING_ACTION.nextDrawing]: {
          key: 'pagedown',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
        [KEY_BINDING_ACTION.previousDrawing]: {
          key: 'pageup',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
        [KEY_BINDING_ACTION.previouslySelectedDrawing]: {
          key: 'left',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
        [KEY_BINDING_ACTION.nextSelectedDrawing]: {
          key: 'right',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
        [KEY_BINDING_ACTION.setActiveLayer]: {
          key: 'shift+l',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
        [KEY_BINDING_ACTION.setActiveStyle]: {
          key: 'shift+s',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
        [KEY_BINDING_ACTION.toggleAddersAndElevations]: {
          key: 'space',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
        [KEY_BINDING_ACTION.renameDrawing]: {
          key: 'f2',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
        [KEY_BINDING_ACTION.lineHighlighter]: { key: 'alt+h', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.freehandHighlighter]: { key: 'alt+f', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.note]: { key: 'alt+n', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.arrow]: { key: 'alt+a', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.rectangle]: { key: 'alt+r', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.circle]: { key: 'alt+c', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.actualSize]: { key: 'ctrl+0', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.textSearch]: { key: '', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.pen]: { key: '', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.dimension]: { key: '', triggerOption: KeyboardShortcutTriggerOption.press },
      };
      sharedUserCompanySettingsFacade.userCompanySettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
        keyboardShortcutsPreferences: keyboardShortcutsPreferences,
      });

      createComponent();
      jest.spyOn(component.saveKeyboardShortcuts, 'emit');

      component.save();

      expect(component.saveKeyboardShortcuts.emit).toHaveBeenCalledWith({ keyboardShortcuts: serverKeyboardShortcuts });
    });

    it('should include textSearch shortcut in emitted keyboardShortcuts when TruEst_LC_2DCanvas_TextSearch is enabled', () => {
      sharedUserCompanySettingsFacade.userCompanySettings$ = of({
        keyboardShortcuts: {
          [KEY_BINDING_ACTION.textSearch]: { key: 'ctrl+f', triggerOption: KeyboardShortcutTriggerOption.press },
        } as KeyboardShortcuts,
      });

      createComponent();
      jest.spyOn(component.saveKeyboardShortcuts, 'emit');

      component.save();

      expect(component.saveKeyboardShortcuts.emit).toHaveBeenCalledWith(
        expect.objectContaining({
          keyboardShortcuts: expect.objectContaining({
            textSearch: { key: 'ctrl+f', triggerOption: KeyboardShortcutTriggerOption.press },
          }),
        })
      );
    });

    it('should not emit server keyboardShortcuts when a key is not valid', () => {
      const serverKeyboardShortcuts = {
        [KEY_BINDING_ACTION.pan]: { key: 'a', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.select]: { key: 'b', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.count]: { key: 'b', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.length]: { key: 'd', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.polygon]: { key: 'e', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.search]: { key: 'f', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.disconnect]: { key: 'g', triggerOption: 'holdKeys' },
        [KEY_BINDING_ACTION.uncount]: { key: 'h', triggerOption: 'holdKeys' },
        [KEY_BINDING_ACTION.polar]: { key: 'i', triggerOption: 'holdKeys' },
        [KEY_BINDING_ACTION.undo]: { key: 'j', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.cancelRun]: { key: 'k', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.copy]: { key: 'l', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.paste]: { key: 'm', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.fitToWindow]: { key: 'n', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.crosshairs]: { key: 'o', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.addToRun]: { key: 'p', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.nextDrawing]: { key: 'q', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.previousDrawing]: { key: 'r', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.previouslySelectedDrawing]: { key: 's', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.nextSelectedDrawing]: { key: 't', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.setActiveLayer]: { key: 'u', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.setActiveStyle]: { key: 'v', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.toggleAddersAndElevations]: { key: 'w', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.renameDrawing]: { key: 'x', triggerOption: 'pressKeys' },
      } as KeyboardShortcuts;
      sharedUserCompanySettingsFacade.userCompanySettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
        keyboardShortcutsPreferences: keyboardShortcutsPreferences,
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
      sharedUserCompanySettingsFacade.userCompanySettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
        keyboardShortcutsPreferences: keyboardShortcutsPreferences,
      });

      createComponent().isKeyValid('Delete');

      expect(component.invalidKeys.size).toBe(1);
    });
    it('should return invalid validation if entered key is a duplicate ', () => {
      const keyboardShortcuts = {
        [KEY_BINDING_ACTION.pan]: { key: 'a', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.select]: { key: 'b', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.count]: { key: 'b', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.length]: { key: 'd', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.polygon]: { key: 'e', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.search]: { key: 'f', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.disconnect]: { key: 'g', triggerOption: 'holdKeys' },
        [KEY_BINDING_ACTION.uncount]: { key: 'h', triggerOption: 'holdKeys' },
        [KEY_BINDING_ACTION.polar]: { key: 'i', triggerOption: 'holdKeys' },
        [KEY_BINDING_ACTION.undo]: { key: 'j', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.cancelRun]: { key: 'k', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.copy]: { key: 'l', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.paste]: { key: 'm', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.fitToWindow]: { key: 'n', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.crosshairs]: { key: 'o', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.addToRun]: { key: 'p', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.nextDrawing]: { key: 'q', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.previousDrawing]: { key: 'r', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.previouslySelectedDrawing]: { key: 's', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.nextSelectedDrawing]: { key: 't', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.setActiveLayer]: { key: 'u', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.setActiveStyle]: { key: 'v', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.toggleAddersAndElevations]: { key: 'w', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.renameDrawing]: { key: 'x', triggerOption: 'pressKeys' },
      } as KeyboardShortcuts;
      sharedUserCompanySettingsFacade.userCompanySettings$ = of({
        keyboardShortcuts: keyboardShortcuts,
        keyboardShortcutsPreferences: keyboardShortcutsPreferences,
      });

      createComponent();
      component.isKeyValid('B');

      expect(component.invalidKeys.size).toBe(1);
    });

    it('should return valid validation', () => {
      const keyboardShortcuts = {
        [KEY_BINDING_ACTION.pan]: { key: 'a', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.select]: { key: 'b', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.count]: { key: 'c', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.length]: { key: 'd', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.polygon]: { key: 'e', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.search]: { key: 'f', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.disconnect]: { key: 'g', triggerOption: 'holdKeys' },
        [KEY_BINDING_ACTION.uncount]: { key: 'h', triggerOption: 'holdKeys' },
        [KEY_BINDING_ACTION.polar]: { key: 'i', triggerOption: 'holdKeys' },
        [KEY_BINDING_ACTION.undo]: { key: 'j', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.cancelRun]: { key: 'k', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.copy]: { key: 'l', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.paste]: { key: 'm', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.fitToWindow]: { key: 'n', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.crosshairs]: { key: 'o', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.addToRun]: { key: 'p', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.nextDrawing]: { key: 'q', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.previousDrawing]: { key: 'r', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.previouslySelectedDrawing]: { key: 's', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.nextSelectedDrawing]: { key: 't', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.setActiveLayer]: { key: 'u', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.setActiveStyle]: { key: 'v', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.toggleAddersAndElevations]: { key: 'w', triggerOption: 'pressKeys' },
        [KEY_BINDING_ACTION.renameDrawing]: { key: 'x', triggerOption: 'pressKeys' },
      } as KeyboardShortcuts;
      sharedUserCompanySettingsFacade.userCompanySettings$ = of({
        keyboardShortcuts: keyboardShortcuts,
        keyboardShortcutsPreferences: keyboardShortcutsPreferences,
      });

      createComponent();
      component.isKeyValid('B');

      expect(component.invalidKeys.size).toBe(0);
    });
  });

  describe('cancel', () => {
    it('should reset the key shortcuts to the previous one', () => {
      const serverKeyboardShortcuts = {
        [KEY_BINDING_ACTION.count]: { key: 'c', triggerOption: 'pressKeys' },
      } as KeyboardShortcuts;
      sharedUserCompanySettingsFacade.userCompanySettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
        keyboardShortcutsPreferences: keyboardShortcutsPreferences,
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
      expect(component.clientKeyboardShortcutsByCategory[category][keybindingLabel].key).toStrictEqual('A');

      component.cancel();
      expect(component.clientKeyboardShortcutsByCategory[category][keybindingLabel].key).toStrictEqual('C');
    });
  });

  describe('restoreToDefaults', () => {
    it('should call restore the shortcuts to the default ones', () => {
      const serverKeyboardShortcuts = {
        [KEY_BINDING_ACTION.count]: 'd',
      } as KeyboardShortcuts;
      sharedUserCompanySettingsFacade.userCompanySettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
      });

      createComponent().restoreToDefaults();

      expect(component.clientKeyboardShortcutsByCategory['newAnnotations']['count'].key).toStrictEqual('C');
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
        [KEY_BINDING_ACTION.length]: { key: 'l', triggerOption: 'pressKeys' },
      } as KeyboardShortcuts;
      sharedUserCompanySettingsFacade.userCompanySettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
      });

      const category = 'newAnnotations';
      const keybindingLabel = 'length';

      createComponent().showPlaceholder(event, category, keybindingLabel);

      expect(inputElement.value).toBe('');
    });

    it('should not clear input value when it does not match the current shortcut', () => {
      const inputElement = document.createElement('input');
      inputElement.value = 'X';
      const event = {
        target: inputElement as EventTarget,
      } as FocusEvent;

      const serverKeyboardShortcuts = {
        [KEY_BINDING_ACTION.length]: { key: 'l', triggerOption: 'pressKeys' },
      } as KeyboardShortcuts;
      sharedUserCompanySettingsFacade.userCompanySettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
      });

      const category = 'newAnnotations';
      const keybindingLabel = 'length';

      createComponent().showPlaceholder(event, category, keybindingLabel);

      expect(inputElement.value).toBe('X');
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
        [KEY_BINDING_ACTION.length]: { key: 'l', triggerOption: 'pressKeys' },
      } as KeyboardShortcuts;
      sharedUserCompanySettingsFacade.userCompanySettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
      });

      const category = 'newAnnotations';
      const keybindingLabel = 'length';

      createComponent().hidePlaceholder(event, category, keybindingLabel);

      expect(inputElement.value).toBe('L');
    });

    it('should not change input value when it is not empty', () => {
      const inputElement = document.createElement('input');
      inputElement.value = 'X';
      const event = {
        target: inputElement as EventTarget,
      } as FocusEvent;

      const serverKeyboardShortcuts = {
        [KEY_BINDING_ACTION.length]: { key: 'l', triggerOption: 'pressKeys' },
      } as KeyboardShortcuts;
      sharedUserCompanySettingsFacade.userCompanySettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
      });

      const category = 'newAnnotations';
      const keybindingLabel = 'length';

      createComponent().hidePlaceholder(event, category, keybindingLabel);

      expect(inputElement.value).toBe('X');
    });
  });

  describe('isCustomisingShortcutEnabled()', () => {
    it('should retrun true if keyboard preference is customisable', () => {
      let serverKeyboardShortcuts: KeyboardShortcuts = {
        [KEY_BINDING_ACTION.pan]: { key: 'p', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.select]: { key: 's', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.count]: { key: 'c', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.length]: { key: 'l', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.polygon]: { key: 'a', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.search]: { key: 'f', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.disconnect]: { key: 'g', triggerOption: KeyboardShortcutTriggerOption.hold },
        [KEY_BINDING_ACTION.uncount]: { key: 'shift', triggerOption: KeyboardShortcutTriggerOption.hold },
        [KEY_BINDING_ACTION.polar]: { key: 'ctrl', triggerOption: KeyboardShortcutTriggerOption.hold },
        [KEY_BINDING_ACTION.undo]: { key: 'ctrl+z', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.cancelRun]: { key: 'esc', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.copy]: { key: 'ctrl+c', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.paste]: { key: 'ctrl+v', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.actualSize]: { key: 'ctrl+0', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.fitToWindow]: {
          key: 'shift+1',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
        [KEY_BINDING_ACTION.crosshairs]: { key: 'h', triggerOption: KeyboardShortcutTriggerOption.press },
        [KEY_BINDING_ACTION.addToRun]: {
          key: 'ctrl+a',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
        [KEY_BINDING_ACTION.nextDrawing]: {
          key: 'pagedown',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
        [KEY_BINDING_ACTION.previousDrawing]: {
          key: 'pageup',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
        [KEY_BINDING_ACTION.previouslySelectedDrawing]: {
          key: 'left',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
        [KEY_BINDING_ACTION.nextSelectedDrawing]: {
          key: 'right',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
        [KEY_BINDING_ACTION.setActiveLayer]: {
          key: 'shift+l',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
        [KEY_BINDING_ACTION.setActiveStyle]: {
          key: 'shift+s',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
        [KEY_BINDING_ACTION.toggleAddersAndElevations]: {
          key: 'space',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
        [KEY_BINDING_ACTION.renameDrawing]: {
          key: 'f2',
          triggerOption: KeyboardShortcutTriggerOption.press,
        },
      };

      sharedUserCompanySettingsFacade.userCompanySettings$ = of({
        keyboardShortcuts: serverKeyboardShortcuts,
        keyboardShortcutsPreferences: keyboardShortcutsPreferences,
      });

      createComponent();

      expect(component.isCustomizingShortcutEnabled('uncount')).toBe(true);
      expect(component.isCustomizingShortcutEnabled('disconnect')).toBe(true);
      expect(component.isCustomizingShortcutEnabled('polar')).toBe(false);
    });
  });

  describe('onTriggerOptionChange', () => {
    it('should update the trigger option in clientKeyboardShortcutsByCategory', () => {
      const mockValue = 'pressKey';
      const mockEvent = { value: mockValue };
      const mockCategoryKey = 'newAnnotations';
      const mockKeybindingKey = 'length';

      const clientKeyboardShortcutsByCategory = {
        newAnnotations: {
          rectangularWorkspace: { key: '', triggerOption: '' },
          polygonWorkspace: { key: '', triggerOption: '' },
          length: { key: 'l', triggerOption: 'pressKey' },
          count: { key: '', triggerOption: '' },
          search: { key: '', triggerOption: '' },
          polygon: { key: '', triggerOption: '' },
          lineHighlighter: { key: '', triggerOption: '' },
          freehandHighlighter: { key: '', triggerOption: '' },
          note: { key: '', triggerOption: '' },
          arrow: { key: '', triggerOption: '' },
          rectangle: { key: '', triggerOption: '' },
          circle: { key: '', triggerOption: '' },
        },
        duringActiveTakeoff: {
          polar: { key: '', triggerOption: '' },
          uncount: { key: '', triggerOption: '' },
          disconnect: { key: '', triggerOption: '' },
          toggleAddersAndElevations: { key: '', triggerOption: '' },
          undo: { key: '', triggerOption: '' },
          cancelRun: { key: '', triggerOption: '' },
        },
        drawings: {
          nextDrawing: { key: '', triggerOption: '' },
          previousDrawing: { key: '', triggerOption: '' },
          previouslySelectedDrawing: { key: '', triggerOption: '' },
          nextSelectedDrawing: { key: '', triggerOption: '' },
          renameDrawing: { key: '', triggerOption: '' },
          actualSize: { key: '', triggerOption: '' },
          fitToWindow: { key: '', triggerOption: '' },
        },
        tools: {
          pan: { key: '', triggerOption: '' },
          select: { key: '', triggerOption: '' },
          copy: { key: '', triggerOption: '' },
          paste: { key: '', triggerOption: '' },
          addToRun: { key: '', triggerOption: '' },
          setActiveLayer: { key: '', triggerOption: '' },
          setActiveStyle: { key: '', triggerOption: '' },
          crosshairs: { key: '', triggerOption: '' },
        },
      };

      const component = createComponent();
      component.clientKeyboardShortcutsByCategory = clientKeyboardShortcutsByCategory;

      component.onTriggerOptionChange(mockEvent, mockCategoryKey, mockKeybindingKey);

      expect(component.clientKeyboardShortcutsByCategory[mockCategoryKey][mockKeybindingKey].triggerOption).toBe(
        mockValue
      );
    });
  });
});
