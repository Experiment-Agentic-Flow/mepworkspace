import { Injectable } from '@angular/core';
import { of } from 'rxjs';
import { StateService } from '@hcworkspace/shared/estimating/user-settings/data-access';
import { KEY_BINDING_ACTION } from '@hcworkspace/shared/estimating/user-settings/model';

@Injectable({
  providedIn: 'root',
})
export class SharedUserSettingsDataAccessStateService extends StateService {
  defaultKeyboardShortcuts$ = of({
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
    [KEY_BINDING_ACTION.fitToWindow]: 'ctrl+0',
    [KEY_BINDING_ACTION.crosshairs]: 'h',
    [KEY_BINDING_ACTION.addToRun]: 'ctrl+a',
    [KEY_BINDING_ACTION.nextDrawing]: 'pagedown',
    [KEY_BINDING_ACTION.previousDrawing]: 'pageup',
    [KEY_BINDING_ACTION.previouslySelectedDrawing]: 'left',
    [KEY_BINDING_ACTION.nextSelectedDrawing]: 'right',
    [KEY_BINDING_ACTION.setActiveLayer]: 'shift+l',
    [KEY_BINDING_ACTION.setActiveStyle]: 'shift+s',
    // [KEY_BINDING_ACTION.toggleAddersAndElevations]: 'space',
  });
}
