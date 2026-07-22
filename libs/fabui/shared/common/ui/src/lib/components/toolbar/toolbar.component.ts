import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, input, output, signal } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';

import { ModusWcButton, ModusWcIcon, ModusWcTooltip } from '@trimble-oss/moduswebcomponents-angular';
import { featureScopeFactory } from '../../transloco.scope';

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
  readonly labelKey: string;
  readonly tooltip?: string;
}

const TOOL_REGISTRY: Record<ToolbarToolId, ToolbarToolConfig> = {
  info: { id: 'info', icon: 'info', labelKey: 'toolbar.labels.info' },
  filter: { id: 'filter', icon: 'filter', labelKey: 'toolbar.labels.filter' },
  settings: { id: 'settings', icon: 'tune', labelKey: 'toolbar.labels.settings' },
  'zoom-in': { id: 'zoom-in', icon: 'zoom_in', labelKey: 'toolbar.labels.zoomIn' },
  'zoom-out': { id: 'zoom-out', icon: 'zoom_out', labelKey: 'toolbar.labels.zoomOut' },
  pan: { id: 'pan', icon: 'open_with', labelKey: 'toolbar.labels.pan' },
  select: { id: 'select', icon: 'box_select', labelKey: 'toolbar.labels.select' },
  add: { id: 'add', icon: 'add', labelKey: 'toolbar.labels.add' },
  edit: { id: 'edit', icon: 'pencil', labelKey: 'toolbar.labels.edit' },
  delete: { id: 'delete', icon: 'delete', labelKey: 'toolbar.labels.delete' },
  refresh: { id: 'refresh', icon: 'refresh', labelKey: 'toolbar.labels.refresh' },
  close: { id: 'close', icon: 'close', labelKey: 'toolbar.labels.close' },
  detach: { id: 'detach', icon: 'window_dock_undock', labelKey: 'toolbar.labels.detach' },
  attach: { id: 'attach', icon: 'close_fullscreen', labelKey: 'toolbar.labels.attach' },
  'bill-of-materials': {
    id: 'bill-of-materials',
    icon: 'clipboard_planning',
    labelKey: 'toolbar.labels.billOfMaterials',
  },
  'work-packages': { id: 'work-packages', icon: 'package', labelKey: 'toolbar.labels.workPackages' },
  assemblies: { id: 'assemblies', icon: 'group_items', labelKey: 'toolbar.labels.assemblies' },
  'project-models': { id: 'project-models', icon: 'master_data', labelKey: 'toolbar.labels.projectModels' },
};

@Component({
  selector: 'fabui-toolbar',
  standalone: true,
  imports: [CommonModule, TranslocoModule, ModusWcButton, ModusWcIcon, ModusWcTooltip],
  providers: [{ provide: TRANSLOCO_SCOPE, useFactory: featureScopeFactory, multi: true }],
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
