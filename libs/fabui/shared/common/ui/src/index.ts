// ============================================================================
// FAB-UI: Shared Common UI Components
// ============================================================================
// This library contains reusable, presentation-layer components for
// FAB-UI applications. All components are standalone and framework-agnostic.

// ----- Modal Component -----
export { FabuiModalComponent } from './lib/components/fabui-modal/fabui-modal.component';

// ----- Components -----
export { FabuiPanelComponent } from './lib/components/panel/panel.component';
export { FabDatePickerComponent } from './lib/components/fab-date-picker/fab-date-picker.component';

// ----- Type Exports -----
export type { FabuiPanelPosition, FabuiPanelDock } from './lib/components/panel/panel.component';

// ----- Toolbar Component -----
export { FabuiToolbarComponent } from './lib/components/toolbar/toolbar.component';
export type { ToolbarToolId } from './lib/components/toolbar/toolbar.component';

// ----- Layout Component -----
export { FabuiLayoutComponent } from './lib/components/layout/layout.component';
export type {
  LayoutItemConfig,
  LayoutSlot,
  LayoutShorthand,
  Breakpoint,
  LayoutResponsiveConfig,
} from './lib/components/layout/layout.component';
