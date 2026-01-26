// Public API exports for ui-components library

// Interfaces
export * from './lib/interfaces/component-interfaces';

// Components - Full exports (ModusWcXxxComponent naming)
export * from './lib/components/button/button.component';
export * from './lib/components/text-input/text-input.component';
export * from './lib/components/select/select.component';
export * from './lib/components/switch/switch.component';
export * from './lib/components/textarea/textarea.component';
export * from './lib/components/checkbox/checkbox.component';
export * from './lib/components/radio/radio.component';
export * from './lib/components/number-input/number-input.component';
export * from './lib/components/date/date.component';
export * from './lib/components/badge/badge.component';
export * from './lib/components/progress/progress.component';
export * from './lib/components/alert/alert.component';
export * from './lib/components/icon/icon.component';
export type { IconVariant } from './lib/components/icon/icon.component';
export * from './lib/components/loader/loader.component';
export * from './lib/components/skeleton/skeleton.component';
export * from './lib/components/tabs/tabs.component';
export * from './lib/components/chip/chip.component';
export * from './lib/components/tooltip/tooltip.component';
export * from './lib/components/modal/modal.component';
export * from './lib/components/collapse/collapse.component';
export * from './lib/components/accordion/accordion.component';
export * from './lib/components/side-panel/side-panel.component';
export * from './lib/components/floating-toolbar/floating-toolbar.component';
export * from './lib/components/docked-panel-container/docked-panel-container.component';

// Alias exports for Modus 2.0 API compatibility (ModusWcXxx naming without "Component" suffix)
// This allows consumers to use either naming convention:
// - ModusWcButtonComponent (Modusy convention)
// - ModusWcButton (Modus 2.0 convention)
export { ModusWcButtonComponent as ModusWcButton } from './lib/components/button/button.component';
export { ModusWcTextInputComponent as ModusWcTextInput } from './lib/components/text-input/text-input.component';
export { ModusWcSelectComponent as ModusWcSelect } from './lib/components/select/select.component';
export { ModusWcSwitchComponent as ModusWcSwitch } from './lib/components/switch/switch.component';
export { ModusWcTextareaComponent as ModusWcTextarea } from './lib/components/textarea/textarea.component';
export { ModusWcCheckboxComponent as ModusWcCheckbox } from './lib/components/checkbox/checkbox.component';
export { ModusWcRadioComponent as ModusWcRadio } from './lib/components/radio/radio.component';
export { ModusWcNumberInputComponent as ModusWcNumberInput } from './lib/components/number-input/number-input.component';
export { ModusWcDateComponent as ModusWcDate } from './lib/components/date/date.component';
export { ModusWcBadgeComponent as ModusWcBadge } from './lib/components/badge/badge.component';
export { ModusWcProgressComponent as ModusWcProgress } from './lib/components/progress/progress.component';
export { ModusWcAlertComponent as ModusWcAlert } from './lib/components/alert/alert.component';
export { ModusWcIconComponent as ModusWcIcon } from './lib/components/icon/icon.component';
export { ModusWcLoaderComponent as ModusWcLoader } from './lib/components/loader/loader.component';
export { ModusWcSkeletonComponent as ModusWcSkeleton } from './lib/components/skeleton/skeleton.component';
export { ModusWcTabsComponent as ModusWcTabs } from './lib/components/tabs/tabs.component';
export { ModusWcChipComponent as ModusWcChip } from './lib/components/chip/chip.component';
export { ModusWcTooltipComponent as ModusWcTooltip } from './lib/components/tooltip/tooltip.component';
export { ModusWcModalComponent as ModusWcModal } from './lib/components/modal/modal.component';
export { ModusWcCollapseComponent as ModusWcCollapse } from './lib/components/collapse/collapse.component';
export { ModusWcAccordionComponent as ModusWcAccordion } from './lib/components/accordion/accordion.component';
export { ModusWcSidePanelComponent as ModusWcSidePanel } from './lib/components/side-panel/side-panel.component';
export { ModusWcFloatingToolbarComponent as ModusWcFloatingToolbar } from './lib/components/floating-toolbar/floating-toolbar.component';
export { ModusWcDockedPanelContainerComponent as ModusWcDockedPanelContainer } from './lib/components/docked-panel-container/docked-panel-container.component';