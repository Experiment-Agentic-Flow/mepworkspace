import { dxToolbarItem } from 'devextreme/ui/toolbar';
import { Observable, of } from 'rxjs';

export interface DropDownButtonItem {
  itemClicked?: (e: any) => void;
  text: string;
  id: string;
}

export interface MEPToolbarItem extends dxToolbarItem {
  showPopupOnClick?: boolean;
  popupTemplateRef?: any;
  htmlTemplateRef?: any;
  disableItem$?: Observable<boolean>;
  hideItem$?: Observable<boolean>;
  tooltipText$?: Observable<string>;
  tooltipText?: string;
  templateCssClass?: string;
  items?: DropDownButtonItem[];
  id?: string;
  url?: string;
  imageSrc?: string;
  iconOnly?: boolean;
  itemClicked?: (e: any) => void;
  dataProductAttribute?: string;
  name?: string;
}

const defaultToolbarItem: MEPToolbarItem = {
  showPopupOnClick: false,
  disableItem$: of(false),
  location: 'after',
  tooltipText$: of(undefined),
  hideItem$: of(false),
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

export const defaultSelectToolbarItem: MEPToolbarItem = createToolbarItem({
  template: 'selectAction',
});

export const defaultCustomButtonToolbarItem: MEPToolbarItem = createToolbarItem({
  template: 'customAction',
});

export const defaultCustomHtmlToolbarItem: MEPToolbarItem = createToolbarItem({
  template: 'customHtmlAction',
});

export const defaultSecondaryButtonToolbarItem: MEPToolbarItem = createToolbarItem({
 template: 'secondaryButtonAction'
});

export const defaultDropDownButtonItem: MEPToolbarItem = createToolbarItem({
  template: 'dropDownButtonAction',
});

export const defaultLinkToolbarItem: MEPToolbarItem = createToolbarItem({
  template: 'linkAction', 
});

export const defaultLinkWithImageToolbarItem: MEPToolbarItem = createToolbarItem({
  template: 'linkWithImageAction',
});

export const defaultLabelToolbarItem: MEPToolbarItem = createToolbarItem({
  template: 'labelToolbarItem',
});
