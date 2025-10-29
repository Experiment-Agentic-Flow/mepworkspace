export type MepGridContextMenuBaseAction = 'delete' | 'edit' | 'duplicate' | 'replace';

export interface MepGridContextMenu<T> {
  id: string;
  text: string;
  action: T;
  items: MepGridContextMenu<T>[];
  disabled?: boolean;
  isSeparator?: boolean;
}
