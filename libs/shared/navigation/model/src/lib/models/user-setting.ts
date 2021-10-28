import { Observable } from 'rxjs';

export interface UserSetting {
  id: string;
  link: string;
  description: string;
  IsVisible$: Observable<boolean>;
}
