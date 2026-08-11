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
  | 'dropdownMenu'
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
  dropdownMenu: 'modus-wc-dropdown-menu',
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

@Injectable({ providedIn: 'root' })
export class ModusPreloadService {
  private readonly document = inject(DOCUMENT);
  private allPreloaded: Promise<void> | null = null;

  /**
   * Preloads every known modus web component, caching the result so that only
   * the first call triggers network requests — all subsequent calls resolve
   * instantly from the cached promise.
   */
  preloadAll(): Promise<void> {
    if (!this.allPreloaded) {
      this.allPreloaded = new Promise<void>((resolve) => {
        if (typeof requestIdleCallback !== 'undefined') {
          requestIdleCallback(() => resolve());
        } else {
          setTimeout(resolve, 0);
        }
      }).then(() => this.preload(Object.keys(MODUS_COMPONENT_TAGS) as ModusComponentName[]));
    }
    return this.allPreloaded;
  }

  preload(components: ReadonlyArray<ModusComponentName>): Promise<void> {
    if (typeof customElements === 'undefined' || !this.document?.body) {
      return Promise.resolve();
    }

    const container = this.document.createElement('div');
    container.style.display = 'none';
    container.setAttribute('aria-hidden', 'true');
    this.document.body.appendChild(container);

    return Promise.all(
      components.map((component) => {
        const tagName = MODUS_COMPONENT_TAGS[component];
        return customElements
          .whenDefined(tagName)
          .then(() => {
            const element = this.document.createElement(tagName) as ModusElement;
            if (tagName === 'modus-wc-modal') {
              (element as HTMLElement & { modalId: string }).modalId = 'modus-preload-modal';
            }
            container.appendChild(element);
            return element.componentOnReady?.() ?? Promise.resolve();
          })
          .catch(() => undefined);
      })
    ).then(() => {
      container.remove();
    });
  }
}
