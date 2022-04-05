import { TestBed } from '@angular/core/testing';
import { KEY_BINDING_ACTION } from '@hcworkspace/data-models/estimate-models';
import { of } from 'rxjs';
import { SharedUserSettingsDataAccessStateService } from './shared-user-settings-data-access-state.service';

describe('SharedUserSettingsDataAccessStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedUserSettingsDataAccessStateService
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedUserSettingsDataAccessStateService);
    expect(subject).toBeTruthy();
  });

  it('should return defaultKeyboardShortcuts', () => {
    const result = [];
    const defaultKeyboardShortcuts = {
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
      [KEY_BINDING_ACTION.paste]: 'ctrl+v',
      [KEY_BINDING_ACTION.fitToWindow]:'ctrl+0'
    }
    const subject = TestBed.inject(SharedUserSettingsDataAccessStateService);
    subject.defaultKeyboardShortcuts$ = of(defaultKeyboardShortcuts);

    subject.defaultKeyboardShortcuts$.subscribe((res) => result.push(res));
    expect(result[0]).toEqual(defaultKeyboardShortcuts);
  });

});
