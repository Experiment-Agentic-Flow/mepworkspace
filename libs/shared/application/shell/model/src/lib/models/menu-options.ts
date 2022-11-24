import { Menu } from '@hcworkspace/shared/application/shell/model';

export interface MenuOptions {
  menuTop: Menu[];
  menuBottom: Menu[];
  noMenuMessage?: string;
}
