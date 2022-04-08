import { KeyboardShortcuts } from '@hcworkspace/shared/user-settings/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract defaultKeyboardShortcuts$: Observable<KeyboardShortcuts>;
}
