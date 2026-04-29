import { ChangeDetectionStrategy, Component, input, output, inject, computed, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonGroup,
  ModusWcButton,
  ModusWcSwitchComponent,
  ModusWcIconComponent,
  ModusWcInputLabelComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  ViewerIntegrationService,
  IFabItem,
  AssemblyStatusType,
  STATUS_COLORS,
  ModelClassificationService,
} from '@hcworkspace/fabui-design/shared/data-access';
import { extractModusBooleanValue } from '@hcworkspace/fabui-design/shared/util';
import { ColorLegendComponent } from './color-legend/color-legend.component';
import {
  ColorByMode,
  ColorLegendItem,
  TagsSettings,
  DEFAULT_TAGS_SETTINGS,
  MeasurementsSettings,
  DEFAULT_MEASUREMENTS_SETTINGS,
  TransparencySettings,
  DEFAULT_TRANSPARENCY_SETTINGS,
  SelectionMembershipInfo,
} from './appearance.models';

@Component({
  selector: 'fabui-appearance-tab',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonGroup,
    ModusWcButton,
    ModusWcSwitchComponent,
    ModusWcIconComponent,
    ModusWcInputLabelComponent,
    ColorLegendComponent,
  ],
  templateUrl: './appearance-tab.component.html',
  styleUrl: './appearance-tab.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppearanceTabComponent {
  // ============================================
  // INPUTS
  // ============================================
  assemblies = input<IFabItem[]>([]);
  workPackages = input<IFabItem[]>([]);
  colorByMode = input<ColorByMode>('default');
  selectedElementIds = input<string[]>([]);

  // ============================================
  // OUTPUTS
  // ============================================
  colorByModeChanged = output<ColorByMode>();
  tagsChanged = output<TagsSettings>();
  measurementsChanged = output<MeasurementsSettings>();
  transparencyChanged = output<TransparencySettings>();

  // ============================================
  // INTERNAL STATE
  // ============================================
  private viewerIntegration = inject(ViewerIntegrationService);
  private modelClassification = inject(ModelClassificationService);
  private lastAppliedMode: ColorByMode | null = null;

  readonly tagsSettings = signal<TagsSettings>({ ...DEFAULT_TAGS_SETTINGS });
  readonly measurementsSettings = signal<MeasurementsSettings>({ ...DEFAULT_MEASUREMENTS_SETTINGS });
  readonly transparencySettings = signal<TransparencySettings>({ ...DEFAULT_TRANSPARENCY_SETTINGS });

  constructor() {
    // No auto-apply effect here. The viewer-3d component is the single
    // source of truth for applying colorization via ViewerIntegrationService.
    // This tab only emits colorByModeChanged when the user picks a mode.
  }

  // ============================================
  // COMPUTED
  // ============================================

  /** Legend items based on active color-by mode */
  legendItems = computed<ColorLegendItem[]>(() => {
    const mode = this.colorByMode();
    switch (mode) {
      case 'assemblies':
        return this.assemblies()
          .filter((a) => a.assemblyColor && a.itemIds?.length)
          .map((a) => ({ name: a.name, color: a.assemblyColor! }));
      case 'workPackages':
        return this.workPackages()
          .filter((wp) => wp.workPackageColor)
          .map((wp) => ({ name: wp.name, color: wp.workPackageColor! }));
      case 'status':
        return Object.entries(STATUS_COLORS).map(([status, color]) => ({
          name: status,
          color,
        }));
      default:
        return [];
    }
  });

  /** Membership info for the first selected element */
  selectionInfo = computed<SelectionMembershipInfo | null>(() => {
    const ids = this.selectedElementIds();
    if (ids.length === 0) return null;

    const firstId = ids[0];
    const assemblies = this.assemblies();
    const wps = this.workPackages();

    const assembly = assemblies.find((a) => a.itemIds?.includes(firstId));
    const wp = wps.find((w) => w.itemIds?.includes(firstId));

    return {
      assemblyName: assembly?.name ?? null,
      assemblyColor: assembly?.assemblyColor ?? null,
      workPackageName: wp?.name ?? null,
      workPackageColor: wp?.workPackageColor ?? null,
    };
  });

  // ============================================
  // COLOR BY HANDLERS
  // ============================================

  onColorByChange(mode: ColorByMode): void {
    if (this.colorByMode() === mode) return;
    this.colorByModeChanged.emit(mode);
  }

  private async applyColorMode(mode: ColorByMode): Promise<void> {
    const allElementIds = await this.viewerIntegration.getAvailableElementIds();
    switch (mode) {
      case 'default':
        await this.viewerIntegration.clearAllColors();
        break;
      case 'assemblies':
        await this.viewerIntegration.colorizeByAssemblies(this.assemblies(), allElementIds);
        break;
      case 'workPackages':
        await this.viewerIntegration.colorizeByWorkPackages(this.workPackages(), this.assemblies(), allElementIds);
        break;
      case 'status':
        await this.viewerIntegration.colorizeByStatus(this.assemblies(), allElementIds);
        break;
    }
  }

  // ============================================
  // TAG HANDLERS
  // ============================================

  onTagToggle(key: keyof TagsSettings, event: CustomEvent<boolean> | Event): void {
    const checked = extractModusBooleanValue(event);
    const updated = { ...this.tagsSettings(), [key]: !!checked };
    this.tagsSettings.set(updated);
    this.tagsChanged.emit(updated);
  }

  // ============================================
  // MEASUREMENTS HANDLERS
  // ============================================

  onMeasurementsToggle(event: CustomEvent<boolean> | Event): void {
    const checked = extractModusBooleanValue(event);
    const updated: MeasurementsSettings = { showMeasurements: !!checked };
    this.measurementsSettings.set(updated);
    this.measurementsChanged.emit(updated);
  }

  // ============================================
  // REFERENCE MODEL OPACITY
  // ============================================

  /** Reads the live reference opacity (0–1) from the service, scaled to 0–100 for the slider. */
  readonly referenceOpacityPercent = computed(() => Math.round(this.modelClassification.referenceOpacity() * 100));

  onReferenceOpacityChange(event: Event): void {
    const percent = parseInt((event.target as HTMLInputElement).value, 10);
    this.modelClassification.setReferenceOpacity(percent / 100);
  }

  // ============================================
  // TRANSPARENCY HANDLERS
  // ============================================

  onGhostToggle(event: CustomEvent<boolean> | Event): void {
    const checked = extractModusBooleanValue(event);
    const updated = { ...this.transparencySettings(), ghostUnassigned: !!checked };
    this.transparencySettings.set(updated);
    this.transparencyChanged.emit(updated);
  }

  onOpacityChange(event: Event): void {
    const value = parseInt((event.target as HTMLInputElement).value, 10);
    const updated = { ...this.transparencySettings(), ghostOpacity: value };
    this.transparencySettings.set(updated);
    this.transparencyChanged.emit(updated);
  }
}
