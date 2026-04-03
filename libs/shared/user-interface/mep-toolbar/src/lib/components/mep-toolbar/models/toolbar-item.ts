import { Signal, WritableSignal, signal } from '@angular/core';
import { dxToolbarItem } from 'devextreme/ui/toolbar';
import { Observable, of } from 'rxjs';

export interface DropDownButtonItem {
  itemClicked?: (e: any) => void;
  text: string;
  id: string;
  imageSrc?: string;
  iconClass?: string;
}

export interface MEPToolbarItem extends dxToolbarItem {
  showPopupOnClick?: boolean;
  popupTemplateRef?: any;
  isPopupVisible?: WritableSignal<boolean>;
  htmlTemplateRef?: any;
  isDisabled?: Signal<boolean>;
  disableItem$?: Observable<boolean>;
  hideItem$?: Observable<boolean>;
  tooltipText$?: Observable<string>;
  tooltipText?: string;
  tooltip?: Signal<string>;
  tooltipTargetSelector?: string;
  templateCssClass?: string;
  items?: DropDownButtonItem[];
  id?: string;
  url?: string;
  imageSrc?: string;
  iconOnly?: boolean;
  itemClicked?: (e: any) => void;

  /**
   * Represents the value for a `data-product-id` HTML attribute.
   * This can be used by product teams to track usage of this button with tools like Gainsight.
   */
  dataProductId?: string;

  name?: string;
  useSignals?: boolean;
  isVisible?: Signal<boolean>;
  templateClass?: Signal<string>;
}

const defaultToolbarItem: MEPToolbarItem = {
  showPopupOnClick: false,
  isPopupVisible: signal(false),
  isDisabled: null,
  disableItem$: of(false),
  location: 'after',
  tooltipText$: of(undefined),
  hideItem$: of(false),
  useSignals: false,
};

const defaultSignalToolbarItem: MEPToolbarItem = {
  showPopupOnClick: false,
  isPopupVisible: signal(false),
  isDisabled: signal(false),
  location: 'after',
  tooltip: signal(null),
  isVisible: signal(true),
  useSignals: true,
  templateClass: signal(''),
};

export const getAddToolbarItem = (item: Partial<MEPToolbarItem>) => {
  const createItem = { ...defaultSignalToolbarItem, template: 'addAction', ...item };
  return createItem as MEPToolbarItem;
};

export const getEditToolbarItem = (item: Partial<MEPToolbarItem>) => {
  const createItem = { ...defaultSignalToolbarItem, template: 'editAction', ...item };
  return createItem as MEPToolbarItem;
};

export const getPrimaryToolbarItem = (item: Partial<MEPToolbarItem>) => {
  const createItem = { ...defaultSignalToolbarItem, template: 'createAction', ...item };
  return createItem as MEPToolbarItem;
};

export const getSecondaryToolbarItem = (item: Partial<MEPToolbarItem>) => {
  const createItem = { ...defaultSignalToolbarItem, template: 'secondaryButtonAction', ...item };
  return createItem as MEPToolbarItem;
};

export const getDeleteToolbarItem = (item: Partial<MEPToolbarItem>) => {
  const deleteItem = { ...defaultSignalToolbarItem, template: 'deleteAction', ...item };
  return deleteItem;
};

export const getDefaultCustomButtonToolbarItem = (item: Partial<MEPToolbarItem>) => {
  const customButton = { ...defaultSignalToolbarItem, template: 'customAction', ...item };
  return customButton as MEPToolbarItem;
};

export const getDefaultCustomHtmlToolbarItem = (item?: Partial<MEPToolbarItem>): MEPToolbarItem => {
  const customHtmlButton = { ...defaultSignalToolbarItem, template: 'customHtmlAction', ...item };
  return customHtmlButton as MEPToolbarItem;
};

export const getToolbarSeparator = (item?: Partial<MEPToolbarItem>): MEPToolbarItem => {
  return {
    ...defaultSignalToolbarItem,
    template: 'toolbarSeparator',
    location: 'before',
    ...item,
  } as MEPToolbarItem;
};

export const getLeftEditToolbarItem = (item: Partial<MEPToolbarItem>) => {
  const createItem = { ...defaultToolbarItem, template: 'editAction', location: 'before', ...item };
  return createItem as MEPToolbarItem;
};

export const getLeftDeleteToolbarItem = (item: Partial<MEPToolbarItem>) => {
  const deleteItem = { ...defaultToolbarItem, template: 'deleteAction', location: 'before', ...item };
  return deleteItem as MEPToolbarItem;
};

export const getLeftCustomButtonToolbarItem = (item: Partial<MEPToolbarItem>) => {
  const customButton = { ...defaultToolbarItem, template: 'customAction', location: 'before', ...item };
  return customButton as MEPToolbarItem;
};

export const getLeftCustomHtmlToolbarItem = (item?: Partial<MEPToolbarItem>): MEPToolbarItem => {
  const customHtmlButton = { ...defaultToolbarItem, template: 'customHtmlAction', location: 'before', ...item };
  return customHtmlButton as MEPToolbarItem;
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
  template: 'secondaryButtonAction',
});

export const defaultDropDownButtonItem: MEPToolbarItem = createToolbarItem({
  template: 'dropDownButtonAction',
});

export const defaultAddDropDownButtonItem: MEPToolbarItem = createToolbarItem({
  template: 'addDropDownButtonAction',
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
