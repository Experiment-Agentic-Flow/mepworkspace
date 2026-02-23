/**
 * UI Components Library - Re-exports from Modus 2.0
 * 
 * This library now re-exports components from @trimble-oss/moduswebcomponents-angular
 * with backward-compatible aliases for existing imports.
 * 
 * Custom components (side-panel, floating-toolbar, docked-panel-container) have been
 * moved to @hcworkspace/fabui-design/shared/feature
 */

// Re-export all Modus 2.0 components with both naming conventions
// Standard Modus 2.0 names (ModusWcXxx)
export {
  ModusWcButton,
  ModusWcTextInput,
  ModusWcSelect,
  ModusWcSwitch,
  ModusWcTextarea,
  ModusWcCheckbox,
  ModusWcRadio,
  ModusWcNumberInput,
  ModusWcDate,
  ModusWcBadge,
  ModusWcProgress,
  ModusWcAlert,
  ModusWcIcon,
  ModusWcLoader,
  ModusWcSkeleton,
  ModusWcTabs,
  ModusWcChip,
  ModusWcTooltip,
  ModusWcModal,
  ModusWcAccordion,
  ModusWcCollapse,
  ModusWcButtonGroup,
  ModusWcAutocomplete,
  ModusWcInputLabel,
  ModusWcInputFeedback,
  ModusWcToast,
  // Layout components
  ModusWcNavbar,
  ModusWcSideNavigation,
  ModusWcMenu,
  ModusWcMenuItem,
  ModusWcDropdownMenu,
} from '@trimble-oss/moduswebcomponents-angular';

// Backward-compatible aliases (ModusWcXxxComponent)
export { ModusWcButton as ModusWcButtonComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcTextInput as ModusWcTextInputComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcSelect as ModusWcSelectComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcSwitch as ModusWcSwitchComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcTextarea as ModusWcTextareaComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcCheckbox as ModusWcCheckboxComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcRadio as ModusWcRadioComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcNumberInput as ModusWcNumberInputComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcDate as ModusWcDateComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcBadge as ModusWcBadgeComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcProgress as ModusWcProgressComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcAlert as ModusWcAlertComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcIcon as ModusWcIconComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcLoader as ModusWcLoaderComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcTabs as ModusWcTabsComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcChip as ModusWcChipComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcTooltip as ModusWcTooltipComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcModal as ModusWcModalComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcAccordion as ModusWcAccordionComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcCollapse as ModusWcCollapseComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcButtonGroup as ModusWcButtonGroupComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcAutocomplete as ModusWcAutocompleteComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcInputLabel as ModusWcInputLabelComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcInputFeedback as ModusWcInputFeedbackComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcToast as ModusWcToastComponent } from '@trimble-oss/moduswebcomponents-angular';

// Layout components
export { ModusWcNavbar as ModusWcNavbarComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcSideNavigation as ModusWcSideNavigationComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcMenu as ModusWcMenuComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcMenuItem as ModusWcMenuItemComponent } from '@trimble-oss/moduswebcomponents-angular';
export { ModusWcDropdownMenu as ModusWcDropdownMenuComponent } from '@trimble-oss/moduswebcomponents-angular';

// Skeleton component
export { ModusWcSkeleton as ModusWcSkeletonComponent } from '@trimble-oss/moduswebcomponents-angular';

// Custom components - re-export from shared/feature for backward compatibility
export {
  ModusWcSidePanelComponent,
  ModusWcFloatingToolbarComponent,
  ModusWcDockedPanelContainerComponent,
  // Types
  PanelMode,
  PanelPosition,
  PanelSize,
  PanelPositionCoords,
  MOBILE_BREAKPOINT,
  FloatingToolbarItem,
  ToolbarPosition,
  ToolbarOrientation,
  ToolbarVariant,
  DockedPanelPosition,
} from '@hcworkspace/fabui-design/shared/feature';

// Type aliases for backward compatibility
export type { SelectOption } from '@hcworkspace/fabui-design/shared/feature';

// Tab interface for tabs component
export interface Tab {
  id: string;
  label: string;
}

// Icon variant type
export type IconVariant = 'outlined' | 'filled';

// Additional type exports for backward compatibility
export type ButtonColor = 'primary' | 'secondary' | 'tertiary' | 'success' | 'warning' | 'danger';
export type ButtonVariant = 'fill' | 'filled' | 'outlined' | 'borderless' | 'text';
export type ComponentSize = 'xs' | 'sm' | 'md' | 'lg';

export interface BaseComponentProps {
  disabled?: boolean;
  size?: ComponentSize;
}

export interface FormComponentProps extends BaseComponentProps {
  required?: boolean;
  errorText?: string;
}
