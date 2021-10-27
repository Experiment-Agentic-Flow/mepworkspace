import { Menu } from '@hcworkspace/shared/navigation/model';

export interface MenuOptions {
  menuTop: Menu[];
  menuBottom: Menu[];
  noMenuMessage?: string;
}
