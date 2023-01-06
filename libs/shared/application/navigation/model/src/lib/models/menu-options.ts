import { Menu } from '@hcworkspace/shared/application/navigation/model';

export interface MenuOptions {
  menuTop: Menu[];
  menuBottom: Menu[];
  noMenuMessage?: string;
}
