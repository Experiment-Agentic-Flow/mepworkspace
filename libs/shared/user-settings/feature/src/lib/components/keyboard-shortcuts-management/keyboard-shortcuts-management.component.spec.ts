import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { StateService } from '../../application-services/state.service';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/user-settings/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { KeyboardShortcutsManagementComponent } from './keyboard-shortcuts-management.component';
import { KEY_BINDING_ACTION } from '@hcworkspace/shared/user-settings/model';


describe('KeyboardShortcutsManagementComponent', () => {
    let component: KeyboardShortcutsManagementComponent;
    let fixture: ComponentFixture<KeyboardShortcutsManagementComponent>;

  const keyboardShortcuts = <any>{
        [KEY_BINDING_ACTION.pan]: 'p',
        [KEY_BINDING_ACTION.select]: 's',
        [KEY_BINDING_ACTION.count]: 'c',
        [KEY_BINDING_ACTION.length]: 'l',
        [KEY_BINDING_ACTION.polygon]: 'a',
        [KEY_BINDING_ACTION.search]: 'f',
        [KEY_BINDING_ACTION.disconnect]: 'g',
        [KEY_BINDING_ACTION.uncount]: 'shift',
        [KEY_BINDING_ACTION.polar]: 'ctrl',
        [KEY_BINDING_ACTION.undo]: 'esc',
        [KEY_BINDING_ACTION.copy]: 'ctrl+c',
        [KEY_BINDING_ACTION.paste]: '',
        [KEY_BINDING_ACTION.fitToWindow]: 'ctrl+0'
    }
    const sharedUserSettingsFacadeStub = {
        keyboardShortcuts$: of(keyboardShortcuts)
    };
    const stateServiceStub = {
        defaultKeyboardShortcuts$: of()
    }

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TranslocoTestingModule, FormsModule, ReactiveFormsModule,],
            declarations: [KeyboardShortcutsManagementComponent],
            providers: [
                { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
                { provide: SharedUserSettingsFacade, useFactory: () => sharedUserSettingsFacadeStub },
                { provide: StateService, useFactory: () => stateServiceStub },
            ]
        })
            .compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(KeyboardShortcutsManagementComponent);
        component = fixture.componentInstance;
        component.keyboardShortcuts = keyboardShortcuts;
        component.invalidKeys = new Map();
        component.invalidKeys.set("Delete", "Shortcut is already assigned");
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should call getControlValue when name is ctrl', () => {
        const result = component.getControlValue('ctrl');
        expect(result).toBe('Control');
    });

    describe('isKeysEdited()', () => {
        it('should call isKeysEdited when any keyboard shortcut value changed', () => {
            component.keyboardShortcuts = keyboardShortcuts;
            component.keybindings = [{ id: "pan", label: "pan", previousValueKeys: ['s'], value: "p", valueKeys: ['p'] },
            { id: 'select', value: 's', label: 'select', previousValueKeys: ['s'], valueKeys: ['s'] }];
            const re = component.isKeysEdited('pan');

            expect(re).toBeTruthy();
        });
    });

    describe('save', () => {
        it('should emit saveKeyboardShortcuts', () => {
            component.keyboardShortcuts = keyboardShortcuts;
            component.keybindings = [{ id: 'pan', value: 'p', label: 'pan', previousValueKeys: 's', valueKeys: ['p'] }];
            component.invalidKeys.clear();
            spyOn(component.saveKeyboardShortcuts, 'emit');
            component.save();
            expect(component.saveKeyboardShortcuts.emit).toHaveBeenCalled();
        });
        it('should not emit saveKeyboardShortcuts if any shortcut already assigned', () => {
            component.keyboardShortcuts = keyboardShortcuts;
            component.invalidKeys.set("Delete", "Shortcut is already assigned");
            component.keybindings = [];
            spyOn(component.saveKeyboardShortcuts, 'emit');
            component.save();
            expect(component.saveKeyboardShortcuts.emit).not.toHaveBeenCalled();
        });
    });

    describe('isKeyValid()', () => {
        it('should return reserved key validation if entered key is reserved key', () => {
            component.keybindings = [{ label: 'pan', id: 'pan', value: 'Delete', valueKeys: ['Delete'] }];
            component.isKeyValid('pan');

            expect(component.invalidKeys.size).toBe(2);
        });
        it('should return invalid validation if entered key is duplicate ', () => {
            component.keybindings = [{ label: 'pan', id: 'pan', value: 'p', valueKeys: ['p'] },
            { label: 'select', id: 'select', value: 's', valueKeys: ['p'] },
            { label: 'paste', id: 'paste', value: 'c', valueKeys: ['p'] }];
            component.isKeyValid('select');

            expect(component.invalidKeys.size).toBe(2);
        });
    });

    describe('onFormControlKeydown', () => {
        it('should onFormControlKeydown if keyboardEvent is ctrlKey ', () => {
            component.keybindings = [{ label: 'pan', id: 'pan', value: 'p', valueKeys: ['c'] }];
            const event = <any>{ preventDefault: () => { }, ctrlKey: true, shiftKey: false, altKey: false, key: 'ctrl' }
            const spy = spyOn(event, 'preventDefault');
            component.onFormControlKeydown(event, 'pan');

            expect(spy).toHaveBeenCalledTimes(1);
        });
        it('should onFormControlKeydown if keyboardEvent is shiftKey', () => {
            component.keybindings = [{ label: 'pan', id: 'pan', value: 'p', valueKeys: ['Shift'] }];
            const event = <any>{ preventDefault: () => { }, ctrlKey: false, shiftKey: true, altKey: false, key: 'Shift' }
            component.onFormControlKeydown(event, 'pan');

            expect(component.onFormControlKeydown).toBeTruthy();
        });
        it('should onFormControlKeydown if keyboardEvent is altKey', () => {
            component.keybindings = [{ label: 'select', id: 'select', value: 's', valueKeys: ['s'] }];
            const event = <any>{ preventDefault: () => { }, ctrlKey: false, shiftKey: false, altKey: true, key: 'Alt' }
            const spy = spyOn(event, 'preventDefault');
            component.onFormControlKeydown(event, 'select');

            expect(spy).toHaveBeenCalledTimes(1);
        });
        it('should onFormControlKeydown if keyboardEvent is Escape', () => {
            component.keybindings = [{ label: 'select', id: 'select', value: 's', valueKeys: ['s'] }];
            const event = <any>{ preventDefault: () => { }, ctrlKey: false, shiftKey: false, altKey: false, key: 'Escape' }
            const spy = spyOn(event, 'preventDefault');
            component.onFormControlKeydown(event, 'select');

            expect(spy).toHaveBeenCalledTimes(1);
        });

        [
            { keyEvent: 'ArrowLeft', expected: 'left' },
            { keyEvent: 'ArrowRight', expected: 'right' },
            { keyEvent: 'ArrowUp', expected: 'up' },
            { keyEvent: 'ArrowDown', expected: 'down' },
          ].forEach((testCase) =>
            it(`should convert ${testCase.keyEvent} keyboardEvent into ${testCase.expected} event and add it to keybindings`, function () {
              component.keybindings = [{ label: 'select', id: 'select', value: 's', valueKeys: ['s'] }];
              const event = <any>{
                preventDefault: () => {},
                ctrlKey: false,
                shiftKey: false,
                altKey: false,
                key: testCase.keyEvent,
              };
      
              component.onFormControlKeydown(event, 'select');
      
              expect(component.keybindings[0].valueKeys).toEqual([testCase.expected]);
            })
          );

        it('should onFormControlKeydown if keyboardEvent is s', () => {
            component.keybindings = [{ label: 'select', id: 'select', value: 's', valueKeys: ['s'] }];
            const event = <any>{ preventDefault: () => { }, ctrlKey: false, shiftKey: false, altKey: false, key: 'a' }
            const spy = spyOn(event, 'preventDefault');
            component.onFormControlKeydown(event, 'select');

            expect(spy).toHaveBeenCalledTimes(1);
        });
    });

    describe('cancel', () => {
        it('should call cancel and return previous key shortcuts', () => {
            const readKeyboardShortcutsSpy = spyOn(component, 'readKeyboardShortcuts');
            component.cancel();

            expect(readKeyboardShortcutsSpy).toHaveBeenCalled();
        });
    });

    it('should get defaultKeyboardShortcuts from stateService', () => {
        const stateService = TestBed.inject(StateService);
        stateService.defaultKeyboardShortcuts$ = of(keyboardShortcuts);
        fixture.detectChanges();
        component.ngOnInit();

        expect(component.previousShortcuts).toEqual(keyboardShortcuts);
    });

    describe('restoreToDefaults', () => {
        it('should call restoreToDefaults', () => {
            const readKeyboardShortcutsSpy = spyOn(component, 'readKeyboardShortcuts');
            component.restoreToDefaults();

            expect(readKeyboardShortcutsSpy).toHaveBeenCalled();
        });
    });

    describe('eventKeyToUserKey', function () {
        [
            { event: '~', expected: '`' },
            { event: '!', expected: '1' },
            { event: '@', expected: '2' },
            { event: '#', expected: '3' },
            { event: '$', expected: '4' },
            { event: '%', expected: '5' },
            { event: '^', expected: '6' },
            { event: '&', expected: '7' },
            { event: '*', expected: '8' },
            { event: '(', expected: '9' },
            { event: ')', expected: '0' },
            { event: '_', expected: '-' },
            { event: '+', expected: '=' },
            { event: '{', expected: '[' },
            { event: '}', expected: ']' },
            { event: ':', expected: ';' },
            { event: '"', expected: '\'' },
            { event: '|', expected: '\\' },
            { event: '<', expected: ',' },
            { event: '>', expected: '.' },
            { event: '?', expected: '/' },
            { event: ' ', expected: 'Space' }
        ].forEach(testCase => it(`should convert ${JSON.stringify(testCase.event)} event into ${JSON.stringify(testCase.expected)}`, function () {
            const result = component.eventKeyToUserKey(testCase.event);

            expect(result).toEqual(testCase.expected);
        }));
    });
});
