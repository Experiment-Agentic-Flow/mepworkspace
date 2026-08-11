import { Component, computed, input, output, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IModel } from '@hcworkspace/fabui/project-models/models';
import { FabuiLayoutComponent } from '@hcworkspace/fabui/shared/common/ui';
import { getFileExtensionFromName, modelNeedsConversion } from '@hcworkspace/fabui/shared/common/util';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import {
  ModusWcButton,
  ModusWcDropdownMenu,
  ModusWcIcon,
  ModusWcLoader,
  ModusWcMenuItem,
  ModusWcTooltip,
} from '@trimble-oss/moduswebcomponents-angular';
import { featureScopeFactory } from '../../../transloco.scope';

@Component({
  selector: 'fabui-project-models-list-item',
  standalone: true,
  imports: [
    TranslocoModule,
    ModusWcButton,
    ModusWcIcon,
    ModusWcLoader,
    ModusWcDropdownMenu,
    ModusWcMenuItem,
    ModusWcTooltip,
    FabuiLayoutComponent,
    RouterLink,
  ],
  providers: [{ provide: TRANSLOCO_SCOPE, useFactory: featureScopeFactory, multi: true }],
  templateUrl: './project-models-list-item.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./project-models-list-item.component.scss'],
})
export class ProjectModelsListItemComponent {
  readonly projectId = input<string | null>(null);
  readonly model = input<IModel>();
  readonly thumbnailUrl = input<string | null>(null);
  readonly menuVisible = input<boolean>(false);
  readonly isClickable = input<boolean>(true);
  readonly ingesting = input<boolean>(false);
  readonly ingestionPercent = input<number>(0);

  readonly configActions = input<{ id: string; display: boolean; menuItems?: { id: string; display: boolean }[] }[]>(
    []
  );
  readonly showImportPrompt = input<boolean>(false);

  readonly visibleMenuItems = computed(
    () =>
      this.configActions()
        .find((a) => a.id === 'menu')
        ?.menuItems?.filter((m) => {
          if (!m.display) {
            return false;
          }
          return !(m.id === 'ingest' && this.ingesting());
        }) ?? []
  );

  readonly showLinkAction = computed(() => this.configActions().find((a) => a.id === 'link')?.display ?? false);
  readonly showLoadAction = computed(() => this.configActions().find((a) => a.id === 'load')?.display ?? false);
  readonly showUnloadAction = computed(() => this.configActions().find((a) => a.id === 'unload')?.display ?? false);
  readonly showUpdateAction = computed(() => this.configActions().find((a) => a.id === 'update')?.display ?? false);
  readonly showMenuAction = computed(
    () => (this.configActions().find((a) => a.id === 'menu')?.display ?? false) && this.visibleMenuItems().length > 0
  );
  readonly showIngestMenuItem = computed(() => this.visibleMenuItems().some((m) => m.id === 'ingest'));

  readonly selected = output<IModel | null>();
  readonly actionTriggered = output<{ model: IModel | undefined; action: string }>();
  readonly menuVisibilityChanged = output<boolean>();
  readonly ingestionPercentLabel = computed(() => Math.max(0, Math.min(100, Math.round(this.ingestionPercent()))));

  onAction(action: string, event: Event): void {
    event.stopPropagation();
    this.actionTriggered.emit({ model: this.model(), action });
  }

  onMenuVisibilityChange(event: CustomEvent<{ isVisible: boolean }>): void {
    event.stopPropagation();
    this.menuVisibilityChanged.emit(event.detail.isVisible);
  }

  getFileExtension(name: string): string {
    return getFileExtensionFromName(name);
  }

  modelNeedsConversion(name: string): boolean {
    return modelNeedsConversion(name);
  }
}
