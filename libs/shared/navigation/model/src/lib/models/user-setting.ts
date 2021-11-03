import { Observable } from 'rxjs';

export interface UserSetting {
  id: string;
  link: string;
  description: string;
  isVisible$: Observable<boolean>;
}
