// ============================================================================
// FAB-UI: Shared Common UI Components
// ============================================================================
// This library contains reusable, presentation-layer components for
// FAB-UI applications. All components are standalone and framework-agnostic.

// ----- Components -----
export { FabuiPanelComponent } from './lib/components/panel/panel.component';
export { FabuiDropdownListSortComponent } from './lib/components/dropdown-list-sort/dropdown-list-sort.component';

// ----- Type Exports -----
export type { FabuiPanelPosition, FabuiPanelDock } from './lib/components/panel/panel.component';
export type {
  FabuiSortDirection,
  IFabuiSortField,
  IFabuiSortStateItem,
} from './lib/components/dropdown-list-sort/dropdown-list-sort.component';

// ----- Toolbar Component -----
export { FabuiToolbarComponent } from './lib/components/toolbar/toolbar.component';
export type { ToolbarToolId } from './lib/components/toolbar/toolbar.component';

export { FabuiModusWCAutocomplete } from './lib/modus-components/forms/autocomplete/fabui-modus-wc-autocomplete.component';
export type {
  AutocompleteAssociation,
  SearchAutocompleteItemsFn,
  CreateAutocompleteItemFn,
} from './lib/modus-components/forms/autocomplete/fabui-modus-wc-autocomplete.component';
export { FabuiModusWcDate } from './lib/modus-components/forms/date/fabui-modus-wc-date.component';
export {
  FabuiModusWcModal,
  type ModalResult,
  type ModalResultAction,
} from './lib/modus-components/modal/fabui-modus-wc-modal.component';
export { FabuiModusWcCheckbox } from './lib/modus-components/forms/checkbox/fabui-modus-wc-checkbox.component';
export { FabuiModusWcNumber } from './lib/modus-components/forms/number/fabui-modus-wc-number.component';
export { FabuiModusWcRadio } from './lib/modus-components/forms/radio/fabui-modus-wc-radio.component';
export { FabuiModusWcSelect } from './lib/modus-components/forms/select/fabui-modus-wc-select.component';
export type { ISelectOption } from './lib/modus-components/forms/select/fabui-modus-wc-select.component';
export { FabuiModusWcText } from './lib/modus-components/forms/text/fabui-modus-wc-text.component';
export { FabuiModusWcTextarea } from './lib/modus-components/forms/textarea/fabui-modus-wc-textarea.component';
export { FabuiModusWcTime } from './lib/modus-components/forms/time/fabui-modus-wc-time.component';
export { FabuiModusWcSwitch } from './lib/modus-components/forms/switch/fabui-modus-wc-switch.component';
export { FabuiModusWcSlider } from './lib/modus-components/forms/slider/fabui-modus-wc-slider.component';
export { FabuiModusWcFeedback } from './lib/modus-components/forms/feedback/fabui-modus-wc-feedback.component';
export { FabuiModusWcLabel } from './lib/modus-components/forms/label/fabui-modus-wc-label.component';
export type { IInputFeedbackProp, IInputFeedbackLevel } from '@trimble-oss/moduswebcomponents';
// ----- Layout Component -----
export { FabuiLayoutComponent } from './lib/components/layout/layout.component';
export type {
  LayoutItemConfig,
  LayoutSlot,
  LayoutShorthand,
  Breakpoint,
  LayoutResponsiveConfig,
} from './lib/components/layout/layout.component';

// ----- Layout Templates -----
export { FabuiPanelToolbarLayoutComponent } from './lib/components/layout/templates/panel-toolbar-layout/panel-toolbar-layout.component';

//--- Documentation Component - development environment only ---
//--- comment out and create route to documentation component in app when/if ready/needed ---
//export { SharedCommonUiDocComponent } from './lib/documentation/shared-common-ui-doc.component';
