import { dxToolbarItem } from 'devextreme/ui/toolbar';
import { Observable, of } from 'rxjs';

export interface DropDownButtonItem {
  itemClicked?: (e: any) => void;
  text: string;
  id: string;
}

export interface MEPToolbarItem extends dxToolbarItem {
  disableItem$?: Observable<boolean>;
  hideItem$?: Observable<boolean>;
  tooltipText$?: Observable<string>;
  itemClicked?: (e: any) => void;
  tooltipText?: string;
  templateCssClass?: string;
  items?: DropDownButtonItem[];
  id?: string;
  url?: string;
}

export const defaultToolbarItem: MEPToolbarItem = {
  disableItem$: of(false),
  location: 'after',
  tooltipText$: of(undefined),
  hideItem$: of(false)
};

export const createToolbarItem = (item?: Partial<MEPToolbarItem>): MEPToolbarItem => {
  return { ...defaultToolbarItem, ...item };
};

export const defaultDeleteToolbarItem: MEPToolbarItem = createToolbarItem({
  template: 'deleteAction',
});

export const defaultEditToolbarItem: MEPToolbarItem = createToolbarItem({
  template: 'editAction',
});

export const defaultAddToolbarItem: MEPToolbarItem = createToolbarItem({
  template: 'addAction',
});

export const defaultCreateToolbarItem: MEPToolbarItem = createToolbarItem({
  template: 'createAction',
});

export const defaultDuplicateToolbarItem: MEPToolbarItem = createToolbarItem({
  template: 'duplicateAction',
});

export const defaultAttachmentsToolbarItem: MEPToolbarItem = createToolbarItem({
  template: 'attachmentsAction',
});

export const defaultCommonButtonToolbarItem: MEPToolbarItem = createToolbarItem({
  template: 'commonButtonAction',
});

export const defaultPrimaryButtonToolbarItem: MEPToolbarItem = createToolbarItem({
  ...defaultCommonButtonToolbarItem,
  templateCssClass: 'btn btn-primary',
});

export const defaultSecondaryButtonToolbarItem: MEPToolbarItem = createToolbarItem({
  ...defaultCommonButtonToolbarItem,
  templateCssClass: 'btn btn-secondary',
});

export const defaultDropDownButtonItem: MEPToolbarItem = createToolbarItem({
  template: 'dropDownButtonAction',
});

export const defaultLinkToolbarItem: MEPToolbarItem = createToolbarItem({
  template: 'linkAction',
});
