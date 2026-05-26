import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

export type ModusComponentName =
  | 'accordion'
  | 'alert'
  | 'autocomplete'
  | 'badge'
  | 'button'
  | 'buttonGroup'
  | 'checkbox'
  | 'chip'
  | 'collapse'
  | 'date'
  | 'fileDropzone'
  | 'icon'
  | 'inputFeedback'
  | 'inputLabel'
  | 'menu'
  | 'menuItem'
  | 'modal'
  | 'numberInput'
  | 'progress'
  | 'radio'
  | 'select'
  | 'skeleton'
  | 'slider'
  | 'switch'
  | 'textInput'
  | 'textarea'
  | 'timeInput'
  | 'tooltip';

type ModusElement = HTMLElement & {
  componentOnReady?: () => Promise<unknown>;
};

const MODUS_COMPONENT_TAGS: Record<ModusComponentName, string> = {
  accordion: 'modus-wc-accordion',
  alert: 'modus-wc-alert',
  autocomplete: 'modus-wc-autocomplete',
  badge: 'modus-wc-badge',
  button: 'modus-wc-button',
  buttonGroup: 'modus-wc-button-group',
  checkbox: 'modus-wc-checkbox',
  chip: 'modus-wc-chip',
  collapse: 'modus-wc-collapse',
  date: 'modus-wc-date',
  fileDropzone: 'modus-wc-file-dropzone',
  icon: 'modus-wc-icon',
  inputFeedback: 'modus-wc-input-feedback',
  inputLabel: 'modus-wc-input-label',
  menu: 'modus-wc-menu',
  menuItem: 'modus-wc-menu-item',
  modal: 'modus-wc-modal',
  numberInput: 'modus-wc-number-input',
  progress: 'modus-wc-progress',
  radio: 'modus-wc-radio',
  select: 'modus-wc-select',
  skeleton: 'modus-wc-skeleton',
  slider: 'modus-wc-slider',
  switch: 'modus-wc-switch',
  textInput: 'modus-wc-text-input',
  textarea: 'modus-wc-textarea',
  timeInput: 'modus-wc-time-input',
  tooltip: 'modus-wc-tooltip',
};

const MODUS_BASE_PRELOAD_COMPONENTS: ReadonlyArray<ModusComponentName> = ['button', 'icon'];

export const MODUS_DEFAULT_PRELOAD_COMPONENTS: ReadonlyArray<ModusComponentName> =
  MODUS_BASE_PRELOAD_COMPONENTS;

export const MODUS_PROJECTS_LIST_PRELOAD_COMPONENTS: ReadonlyArray<ModusComponentName> = [
  ...MODUS_BASE_PRELOAD_COMPONENTS,
  'badge',
  'buttonGroup',
  'checkbox',
  'chip',
  'collapse',
  'numberInput',
  'progress',
  'select',
  'skeleton',
  'textInput',
];

export const MODUS_PROJECTS_DETAILS_PRELOAD_COMPONENTS: ReadonlyArray<ModusComponentName> = [
  ...MODUS_BASE_PRELOAD_COMPONENTS,
  'skeleton',
];

export const MODUS_PROJECTS_WIZARD_PRELOAD_COMPONENTS: ReadonlyArray<ModusComponentName> = [
  ...MODUS_BASE_PRELOAD_COMPONENTS,
  'alert',
  'autocomplete',
  'checkbox',
  'date',
  'fileDropzone',
  'inputFeedback',
  'inputLabel',
  'radio',
  'select',
  'textInput',
  'textarea',
];

export const MODUS_PROJECTS_EDITOR_PRELOAD_COMPONENTS: ReadonlyArray<ModusComponentName> = [
  ...MODUS_PROJECTS_WIZARD_PRELOAD_COMPONENTS,
  'accordion',
  'collapse',
  'menu',
  'menuItem',
  'skeleton',
];

export const MODUS_SETTINGS_PRELOAD_COMPONENTS: ReadonlyArray<ModusComponentName> = [
  ...MODUS_BASE_PRELOAD_COMPONENTS,
  'accordion',
  'collapse',
  'menu',
  'menuItem',
];

export const MODUS_VIEWER_3D_PRELOAD_COMPONENTS: ReadonlyArray<ModusComponentName> = [
  ...MODUS_BASE_PRELOAD_COMPONENTS,
  'progress',
];

export const MODUS_DETACHED_BOM_PRELOAD_COMPONENTS: ReadonlyArray<ModusComponentName> = [
  ...MODUS_BASE_PRELOAD_COMPONENTS,
  'progress',
];

@Injectable({ providedIn: 'root' })
export class ModusPreloadService {
  private readonly document = inject(DOCUMENT);

  preloadDefaults(): Promise<void> {
    return this.preload(MODUS_DEFAULT_PRELOAD_COMPONENTS);
  }

  preload(components: ReadonlyArray<ModusComponentName>): Promise<void> {
    if (typeof customElements === 'undefined' || !this.document?.body) {
      return Promise.resolve();
    }

    return Promise.all(
      components.map((component) => this.preloadComponent(component).catch(() => undefined))
    ).then(() => undefined);
  }

  private preloadComponent(component: ModusComponentName): Promise<void> {
    const tagName = MODUS_COMPONENT_TAGS[component];
    let element: ModusElement | null = null;

    return customElements
      .whenDefined(tagName)
      .then(() => {
        element = this.document.createElement(tagName) as ModusElement;
        element.style.display = 'none';
        this.document.body.appendChild(element);
        return element.componentOnReady?.() ?? Promise.resolve();
      })
      .catch(() => undefined)
      .finally(() => {
        if (element?.isConnected) {
          element.remove();
        }
      })
      .then(() => undefined);
  }
}
