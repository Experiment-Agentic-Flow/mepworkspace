import { ScrollingModule } from '@angular/cdk/scrolling';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { filter } from 'rxjs/operators';
import { ManageModelsComponent } from '../manage-models/manage-models.component';
import { ModelsPageCardComponent } from './card/models-page-card.component';
import { ModelsPageToolbarComponent } from './toolbar/models-page-toolbar.component';

/**
 * Redesigned Models page (feature-flagged behind `LC_3DQTO_ModelsPageRedesign`).
 * Displays each model as a list item card, newest first, with an Add Model action.
 * The legacy grid design remains available when the flag is disabled.
 */
@Component({
  selector: 'mep-models-page',
  imports: [
    ScrollingModule,
    SharedUserInterfaceMepSpinnerModule,
    TranslocoDirective,
    ManageModelsComponent,
    ModelsPageCardComponent,
    ModelsPageToolbarComponent,
  ],
  templateUrl: './models-page.component.html',
  styleUrls: ['./models-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModelsPageComponent {
  private readonly modelsFacade = inject(ModelsFacade);
  private readonly translocoService = inject(TranslocoService);
  private readonly toastService = inject(MepToastService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly models = toSignal(this.modelsFacade.models$, { initialValue: [] as Model3D[] });

  readonly isModelsOperationInProgress = this.modelsFacade.isModelsOperationInProgress;

  /** Models ordered newest-first so a newly added model appears at the top. */
  readonly sortedModels = computed(() =>
    [...this.models()].sort(
      (a, b) => new Date(b.activeVersion.uploadedAt).getTime() - new Date(a.activeVersion.uploadedAt).getTime()
    )
  );

  readonly hasModels = computed(() => this.sortedModels().length > 0);

  readonly selectedModelIds = signal<Set<string>>(new Set());

  readonly isManageModalVisible = signal(false);

  constructor() {
    this.modelsFacade.model3DTakeoffItemsAdded$
      .pipe(
        filter((status) => status !== undefined),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((success) => {
        if (success) {
          this.toastService.success(
            this.translocoService.translate('modelsFeature.newModelList.addModelSuccessMessage')
          );
        } else {
          this.toastService.error(this.translocoService.translate('modelsFeature.newModelList.addModelFailureMessage'));
        }
        this.modelsFacade.resetModel3DTakeoffItemsAdded();
      });
  }

  onAddModel(): void {
    this.isManageModalVisible.set(true);
  }

  onManageModelClose(): void {
    this.isManageModalVisible.set(false);
  }

  isSelected(modelId: string): boolean {
    return this.selectedModelIds().has(modelId);
  }

  onSelectionChange(modelId: string): void {
    const selected = new Set(this.selectedModelIds());
    if (selected.has(modelId)) {
      selected.delete(modelId);
    } else {
      selected.add(modelId);
    }
    this.selectedModelIds.set(selected);
  }
}
