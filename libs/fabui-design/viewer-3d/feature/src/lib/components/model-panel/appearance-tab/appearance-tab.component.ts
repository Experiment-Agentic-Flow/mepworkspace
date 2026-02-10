import { Component, input, output, inject, computed, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonGroup,
  ModusWcButton,
  ModusWcSwitchComponent,
  ModusWcIconComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  ViewerIntegrationService,
  IFabItem,
  AssemblyStatusType,
  STATUS_COLORS,
} from '@hcworkspace/fabui-design/shared/data-access';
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
    ColorLegendComponent,
  ],
  template: `
    <div class="appearance-tab">

      <!-- ========== COLOR BY ========== -->
      <div class="section">
        <label class="section-label">Color by</label>
        <modus-wc-button-group
          selection-type="single"
          variant="outlined"
          color="primary">
          <modus-wc-button
            size="sm"
            [pressed]="colorByMode() === 'default'"
            (buttonClick)="onColorByChange('default')">
            Default
          </modus-wc-button>
          <modus-wc-button
            size="sm"
            [pressed]="colorByMode() === 'assemblies'"
            (buttonClick)="onColorByChange('assemblies')">
            Assemblies
          </modus-wc-button>
          <modus-wc-button
            size="sm"
            [pressed]="colorByMode() === 'workPackages'"
            (buttonClick)="onColorByChange('workPackages')">
            WP
          </modus-wc-button>
          <modus-wc-button
            size="sm"
            [pressed]="colorByMode() === 'status'"
            (buttonClick)="onColorByChange('status')">
            Status
          </modus-wc-button>
        </modus-wc-button-group>
      </div>

      @if (legendItems().length > 0) {
        <div class="section">
          <label class="section-label">Legend</label>
          <fabui-color-legend [items]="legendItems()" />
        </div>
      }

      <hr class="section-divider" />

      <!-- ========== TAGS ========== -->
      <div class="section">
        <label class="section-label">
          <modus-wc-icon name="label" decorative size="xs"></modus-wc-icon>
          Tags
        </label>
        <div class="toggle-row">
          <span class="toggle-label">Assembly Name</span>
          <modus-wc-switch
            size="sm"
            [value]="tagsSettings().showAssemblyName"
            (inputChange)="onTagToggle('showAssemblyName', $event)">
          </modus-wc-switch>
        </div>
        <div class="toggle-row">
          <span class="toggle-label">Work Package</span>
          <modus-wc-switch
            size="sm"
            [value]="tagsSettings().showWorkPackage"
            (inputChange)="onTagToggle('showWorkPackage', $event)">
          </modus-wc-switch>
        </div>
        <div class="toggle-row">
          <span class="toggle-label">Part Number</span>
          <modus-wc-switch
            size="sm"
            [value]="tagsSettings().showPartNumber"
            (inputChange)="onTagToggle('showPartNumber', $event)">
          </modus-wc-switch>
        </div>
      </div>

      <hr class="section-divider" />

      <!-- ========== MEASUREMENTS ========== -->
      <div class="section">
        <label class="section-label">
          <modus-wc-icon name="straighten" decorative size="xs"></modus-wc-icon>
          Measurements
        </label>
        <div class="toggle-row">
          <span class="toggle-label">Show Measurements</span>
          <modus-wc-switch
            size="sm"
            [value]="measurementsSettings().showMeasurements"
            (inputChange)="onMeasurementsToggle($event)">
          </modus-wc-switch>
        </div>
      </div>

      <hr class="section-divider" />

      <!-- ========== TRANSPARENCY ========== -->
      <div class="section">
        <label class="section-label">
          <modus-wc-icon name="visibility" decorative size="xs"></modus-wc-icon>
          Transparency
        </label>
        <div class="toggle-row">
          <span class="toggle-label">Ghost Unassigned</span>
          <modus-wc-switch
            size="sm"
            [value]="transparencySettings().ghostUnassigned"
            (inputChange)="onGhostToggle($event)">
          </modus-wc-switch>
        </div>
        @if (transparencySettings().ghostUnassigned) {
          <div class="opacity-row">
            <span class="toggle-label">Opacity</span>
            <div class="opacity-control">
              <input
                type="range"
                class="opacity-slider"
                min="0"
                max="100"
                step="5"
                [value]="transparencySettings().ghostOpacity"
                (input)="onOpacityChange($event)" />
              <span class="opacity-value">{{ transparencySettings().ghostOpacity }}%</span>
            </div>
          </div>
        }
      </div>

      <hr class="section-divider" />

      <!-- ========== SELECTION INFO ========== -->
      <div class="section">
        <label class="section-label">
          <modus-wc-icon name="info_outlined" decorative size="xs"></modus-wc-icon>
          Selection Info
        </label>
        @if (selectionInfo(); as info) {
          <div class="info-cards">
            @if (info.assemblyName) {
              <div class="info-card">
                <div class="info-swatch" [style.background-color]="info.assemblyColor || '#ccc'"></div>
                <div class="info-details">
                  <span class="info-type">Assembly</span>
                  <span class="info-name">{{ info.assemblyName }}</span>
                </div>
              </div>
            }
            @if (info.workPackageName) {
              <div class="info-card">
                <div class="info-swatch" [style.background-color]="info.workPackageColor || '#ccc'"></div>
                <div class="info-details">
                  <span class="info-type">Work Package</span>
                  <span class="info-name">{{ info.workPackageName }}</span>
                </div>
              </div>
            }
            @if (!info.assemblyName && !info.workPackageName) {
              <span class="info-empty">Not assigned to any assembly or work package</span>
            }
          </div>
        } @else {
          <span class="info-empty">Select an element to see its assignment</span>
        }
      </div>
    </div>
  `,
  styleUrl: './appearance-tab.component.scss',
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
  private lastAppliedMode: ColorByMode | null = null;

  readonly tagsSettings = signal<TagsSettings>({ ...DEFAULT_TAGS_SETTINGS });
  readonly measurementsSettings = signal<MeasurementsSettings>({ ...DEFAULT_MEASUREMENTS_SETTINGS });
  readonly transparencySettings = signal<TransparencySettings>({ ...DEFAULT_TRANSPARENCY_SETTINGS });

  constructor() {
    // Apply color mode when the parent changes it (e.g. via tab switch)
    effect(() => {
      const mode = this.colorByMode();
      if (mode !== this.lastAppliedMode) {
        this.lastAppliedMode = mode;
        this.applyColorMode(mode);
      }
    });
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
          .filter(a => a.assemblyColor && a.itemIds?.length)
          .map(a => ({ name: a.name, color: a.assemblyColor! }));
      case 'workPackages':
        return this.workPackages()
          .filter(wp => wp.workPackageColor)
          .map(wp => ({ name: wp.name, color: wp.workPackageColor! }));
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

    const assembly = assemblies.find(a => a.itemIds?.includes(firstId));
    const wp = wps.find(w => w.itemIds?.includes(firstId));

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

  onTagToggle(key: keyof TagsSettings, event: Event): void {
    const checked = (event.target as any)?.value ?? (event as any)?.detail;
    const updated = { ...this.tagsSettings(), [key]: !!checked };
    this.tagsSettings.set(updated);
    this.tagsChanged.emit(updated);
  }

  // ============================================
  // MEASUREMENTS HANDLERS
  // ============================================

  onMeasurementsToggle(event: Event): void {
    const checked = (event.target as any)?.value ?? (event as any)?.detail;
    const updated: MeasurementsSettings = { showMeasurements: !!checked };
    this.measurementsSettings.set(updated);
    this.measurementsChanged.emit(updated);
  }

  // ============================================
  // TRANSPARENCY HANDLERS
  // ============================================

  onGhostToggle(event: Event): void {
    const checked = (event.target as any)?.value ?? (event as any)?.detail;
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
