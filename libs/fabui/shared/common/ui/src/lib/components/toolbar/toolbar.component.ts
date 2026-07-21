import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, input, output, signal } from '@angular/core';

import { ModusWcButton, ModusWcIcon, ModusWcTooltip } from '@trimble-oss/moduswebcomponents-angular';

export type ToolbarOrientation = 'horizontal' | 'vertical';
export type ToolbarDock = 'viewport' | 'host';
export type ToolbarPositionX = 'start' | 'center' | 'end';
export type ToolbarPositionY = 'top' | 'center' | 'bottom';
export type ToolbarButtonSize = 'sm' | 'md' | 'lg';
export type ToolbarButtonShape = 'square' | 'circle';
export type ToolbarButtonColor = 'default' | 'primary' | 'secondary' | 'tertiary' | 'success' | 'warning' | 'danger';

export type ToolbarToolId =
  | 'info'
  | 'filter'
  | 'settings'
  | 'zoom-in'
  | 'zoom-out'
  | 'pan'
  | 'select'
  | 'add'
  | 'edit'
  | 'delete'
  | 'refresh'
  | 'close'
  | 'detach'
  | 'attach'
  | 'bill-of-materials'
  | 'work-packages'
  | 'assemblies'
  | 'project-models';

interface ToolbarToolConfig {
  readonly id: ToolbarToolId;
  readonly icon: string;
  readonly label: string;
  readonly tooltip?: string;
}

const TOOL_REGISTRY: Record<ToolbarToolId, ToolbarToolConfig> = {
  info: { id: 'info', icon: 'info', label: 'Info' },
  filter: { id: 'filter', icon: 'filter', label: 'Filters' },
  settings: { id: 'settings', icon: 'tune', label: 'Settings' },
  'zoom-in': { id: 'zoom-in', icon: 'zoom_in', label: 'Zoom In' },
  'zoom-out': { id: 'zoom-out', icon: 'zoom_out', label: 'Zoom Out' },
  pan: { id: 'pan', icon: 'open_with', label: 'Pan' },
  select: { id: 'select', icon: 'box_select', label: 'Select' },
  add: { id: 'add', icon: 'add', label: 'Add' },
  edit: { id: 'edit', icon: 'pencil', label: 'Edit' },
  delete: { id: 'delete', icon: 'delete', label: 'Delete' },
  refresh: { id: 'refresh', icon: 'refresh', label: 'Refresh' },
  close: { id: 'close', icon: 'close', label: 'Close' },
  detach: { id: 'detach', icon: 'window_dock_undock', label: 'Detach' },
  attach: { id: 'attach', icon: 'close_fullscreen', label: 'Attach' },
  'bill-of-materials': { id: 'bill-of-materials', icon: 'clipboard_planning', label: 'Bill of Materials' },
  'work-packages': { id: 'work-packages', icon: 'package', label: 'Work Packages' },
  assemblies: { id: 'assemblies', icon: 'group_items', label: 'Assemblies' },
  'project-models': { id: 'project-models', icon: 'master_data', label: 'Project Models' },
};

@Component({
  selector: 'fabui-toolbar',
  standalone: true,
  imports: [CommonModule, ModusWcButton, ModusWcIcon, ModusWcTooltip],
  templateUrl: './toolbar.component.html',
  styleUrls: ['./toolbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabuiToolbarComponent {
  readonly orientation = input<ToolbarOrientation>('horizontal');
  readonly fullWidth = input<boolean>(false);
  readonly fullHeight = input<boolean>(false);
  readonly dock = input<ToolbarDock>('host');
  readonly positionX = input<ToolbarPositionX>('start');
  readonly positionY = input<ToolbarPositionY>('top');
  readonly tools = input<readonly ToolbarToolId[]>([]);
  readonly buttonSize = input<ToolbarButtonSize>('sm');
  readonly buttonShape = input<ToolbarButtonShape>('square');
  readonly buttonColor = input<ToolbarButtonColor>('default');
  readonly buttonHasBackground = input<boolean>(false);
  readonly showActiveState = input<boolean>(false);
  readonly activeTool = input<ToolbarToolId | null>(null);
  readonly toolBadges = input<Partial<Record<ToolbarToolId, number>>>({});
  readonly toolTooltips = input<Partial<Record<ToolbarToolId, string>>>({});

  readonly toolSelected = output<{ id: ToolbarToolId } | null>();

  readonly activeToolIdInternal = signal<ToolbarToolId | null>(null);
  readonly activeToolId = computed(() => this.activeTool() ?? this.activeToolIdInternal());

  constructor() {
    // When the parent takes control by providing a non-null activeTool, clear the
    // internal state so it never leaks back when the parent later resets to null.
    effect(() => {
      if (this.activeTool() !== null) {
        this.activeToolIdInternal.set(null);
      }
    });
  }

  readonly renderedTools = computed(() => {
    const uniqueIds = Array.from(new Set(this.tools()));
    return uniqueIds.map((id) => TOOL_REGISTRY[id]).filter((tool): tool is ToolbarToolConfig => Boolean(tool));
  });

  readonly hostClass = computed(() => {
    const classes = [
      'fabui-toolbar',
      `fabui-toolbar--${this.orientation()}`,
      `fabui-toolbar--dock-${this.dock()}`,
      `fabui-toolbar--x-${this.positionX()}`,
      `fabui-toolbar--y-${this.positionY()}`,
    ];

    if (this.fullWidth()) {
      classes.push('fabui-toolbar--full-width');
    }

    if (this.fullHeight()) {
      classes.push('fabui-toolbar--full-height');
    }

    return classes.join(' ');
  });

  onToolClick(id: ToolbarToolId): void {
    if (this.activeToolId() === id) {
      this.activeToolIdInternal.set(null);
      this.toolSelected.emit(null);
    } else {
      this.activeToolIdInternal.set(id);
      this.toolSelected.emit({ id });
    }
  }
}
