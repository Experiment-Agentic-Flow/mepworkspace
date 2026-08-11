import { ChangeDetectionStrategy, Component, EventEmitter, Output, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Model3D, ModelVersionConfig } from '@hcworkspace/livecount/models/model';
import { TranslocoDirective, TranslocoService, TranslocoPipe } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxSelectBoxModule, DxTooltipModule } from 'devextreme-angular';
import { ValueChangedEvent } from 'devextreme/ui/select_box';

/**
 * Presentational list item for a single 3D model in the redesigned Models page.
 * Renders the selection checkbox, thumbnail (opens the model on the Quantity Takeoff page),
 * name, display-only status badge, active version with a read-only previous-versions
 * dropdown, a version-availability icon, and the uploaded date.
 */
@Component({
  selector: 'mep-models-page-card',
  imports: [TranslocoDirective, TranslocoLocaleModule, TranslocoPipe, DxSelectBoxModule, DxTooltipModule],
  templateUrl: './models-page-card.component.html',
  styleUrls: ['./models-page-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModelsPageCardComponent {
  private readonly modelsFacade = inject(ModelsFacade);
  private readonly router = inject(Router);
  private readonly translocoService = inject(TranslocoService);

  /** The model rendered by this card. */
  readonly model = input.required<Model3D>();

  /** Whether this card is currently selected. */
  readonly selected = input<boolean>(false);

  /** Emits the model id when its selection checkbox is toggled. */
  @Output() readonly selectionChange = new EventEmitter<string>();

  readonly activeLang = this.translocoService.getActiveLang();

  /** Status badge info based on model status. */
  readonly statusBadge = computed(() => {
    const status = this.model().status;
    const statusMap: Record<string, { key: string; cssClass: string }> = {
      '0': { key: 'modelsFeature.newModelList.modelStatus.none', cssClass: 'model-status-badge--none' },
      '1': { key: 'modelsFeature.newModelList.modelStatus.inProgress', cssClass: 'model-status-badge--in-progress' },
      '2': { key: 'modelsFeature.newModelList.modelStatus.complete', cssClass: 'model-status-badge--complete' },
    };
    return statusMap[status] ?? statusMap['0'];
  });

  /** Previous versions, newest first (active version excluded). */
  readonly previousVersions = computed(() => {
    return [...this.model().versions].sort((a, b) => b.versionNumber - a.versionNumber);
  });

  readonly hasPreviousVersions = computed(() => this.previousVersions().length > 0);

  /** A newer version exists in Trimble Connect that hasn't been added to this model yet. */
  readonly hasNewVersionAvailable = computed(() => this.model().newestAvailableVersion != null);

  /** Active version followed by previous versions (newest first) for the version select data source, all read-only. */
  readonly allVersions = computed(() =>
    [this.model().activeVersion, ...this.previousVersions()].map((version) => ({
      ...version,
      disabled: true,
    }))
  );

  /** Display label for a version, falling back to the version number when no text is provided. */
  readonly versionLabel = (version: ModelVersionConfig): string => version.versionText || `v${version.versionNumber}`;

  readonly versionSelectDropDownStyle = {
    width: 144,
    maxHeight: 180,
    wrapperAttr: { class: 'version-select-dropdown' },
  };

  /** Opens the model on the Quantity Takeoff page (existing behavior). */
  openModel(): void {
    const model = this.model();
    this.modelsFacade.selectedModel(model.activeVersion.connectFileId);
    this.router.navigate(['/quantity-takeoff']);
  }

  onCheckboxChange(): void {
    this.selectionChange.emit(this.model().id);
  }
}
