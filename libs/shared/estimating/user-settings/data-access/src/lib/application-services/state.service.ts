import { KeyboardShortcuts } from '@hcworkspace/shared/estimating/user-settings/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract defaultKeyboardShortcuts$: Observable<KeyboardShortcuts>;
}
