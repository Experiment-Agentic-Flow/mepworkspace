import { Component, input, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonGroup,
  ModusWcButton,
} from '@hcworkspace/fabui-design/ui-components';
import {
  ViewerIntegrationService,
  IFabItem,
  AssemblyStatusType,
  STATUS_COLORS,
} from '@hcworkspace/fabui-design/shared/data-access';
import { ColorLegendComponent } from './color-legend/color-legend.component';
import { ColorByMode, ColorLegendItem } from './appearance.models';

@Component({
  selector: 'fabui-appearance-tab',
  standalone: true,
  imports: [CommonModule, ModusWcButtonGroup, ModusWcButton, ColorLegendComponent],
  template: `
    <div class="appearance-tab">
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
    </div>
  `,
  styles: [`
    .appearance-tab {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding: 12px;
    }

    .section {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .section-label {
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--modus-wc-color-base-content, #252a2e);
      opacity: 0.7;
    }

    modus-wc-button-group {
      width: 100%;
    }
  `],
})
export class AppearanceTabComponent {
  // Inputs from parent
  assemblies = input<IFabItem[]>([]);
  workPackages = input<IFabItem[]>([]);

  // Injected services
  private viewerIntegration = inject(ViewerIntegrationService);

  // State
  colorByMode = signal<ColorByMode>('default');

  // Derived legend items based on active mode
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

  /**
   * Handle color mode change from button clicks.
   */
  async onColorByChange(mode: ColorByMode): Promise<void> {
    // If clicking the already-active mode, do nothing
    if (this.colorByMode() === mode) return;

    this.colorByMode.set(mode);
    await this.applyColorMode(mode);
  }

  /**
   * Apply the selected color mode to the 3D viewer.
   */
  private async applyColorMode(mode: ColorByMode): Promise<void> {
    // Gather all element IDs from the viewer for ghosting/full colorization
    const allElementIds = await this.viewerIntegration.getAvailableElementIds();

    switch (mode) {
      case 'default':
        await this.viewerIntegration.clearAllColors();
        break;

      case 'assemblies':
        await this.viewerIntegration.colorizeByAssemblies(
          this.assemblies(),
          allElementIds
        );
        break;

      case 'workPackages':
        await this.viewerIntegration.colorizeByWorkPackages(
          this.workPackages(),
          this.assemblies(),
          allElementIds
        );
        break;

      case 'status':
        await this.viewerIntegration.colorizeByStatus(
          this.assemblies(),
          allElementIds
        );
        break;
    }
  }
}
