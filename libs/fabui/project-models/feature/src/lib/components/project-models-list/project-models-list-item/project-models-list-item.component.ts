import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IModel } from '@hcworkspace/fabui/project-models/models';
import { FabuiLayoutComponent } from '@hcworkspace/fabui/shared/common/ui';
import { getFileExtensionFromName, modelNeedsConversion } from '@hcworkspace/fabui/shared/common/util';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import {
  ModusWcButton,
  ModusWcDropdownMenu,
  ModusWcIcon,
  ModusWcMenuItem,
} from '@trimble-oss/moduswebcomponents-angular';
import { featureScopeFactory } from '../../../transloco.scope';

@Component({
  selector: 'fabui-project-models-list-item',
  standalone: true,
  imports: [
    TranslocoModule,
    ModusWcButton,
    ModusWcIcon,
    ModusWcDropdownMenu,
    ModusWcMenuItem,
    FabuiLayoutComponent,
    RouterLink,
  ],
  providers: [{ provide: TRANSLOCO_SCOPE, useFactory: featureScopeFactory, multi: true }],
  templateUrl: './project-models-list-item.component.html',
  styleUrls: ['./project-models-list-item.component.scss'],
})
export class ProjectModelsListItemComponent {
  readonly projectId = input<string | null>(null);
  readonly model = input<IModel>();
  readonly thumbnailUrl = input<string | null>(null);

  readonly configActions = input<{ id: string; display: boolean; menuItems?: { id: string; display: boolean }[] }[]>(
    []
  );

  readonly showLinkAction = computed(() => this.configActions().find((a) => a.id === 'link')?.display ?? false);
  readonly showLoadAction = computed(() => this.configActions().find((a) => a.id === 'load')?.display ?? false);
  readonly showUnloadAction = computed(() => this.configActions().find((a) => a.id === 'unload')?.display ?? false);
  readonly showMenuAction = computed(() => this.configActions().find((a) => a.id === 'menu')?.display ?? false);
  readonly showIngestMenuItem = computed(
    () =>
      this.configActions()
        .find((a) => a.id === 'menu')
        ?.menuItems?.find((m) => m.id === 'ingest')?.display ?? false
  );

  readonly selected = output<IModel | null>();
  readonly actionTriggered = output<{ model: IModel | undefined; action: string }>();

  onAction(action: string, event: Event): void {
    event.stopPropagation();
    this.actionTriggered.emit({ model: this.model(), action });
  }

  getFileExtension(name: string): string {
    return getFileExtensionFromName(name);
  }

  modelNeedsConversion(name: string): boolean {
    return modelNeedsConversion(name);
  }
}
