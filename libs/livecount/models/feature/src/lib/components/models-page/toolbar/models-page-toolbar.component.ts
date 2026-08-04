import { ChangeDetectionStrategy, Component, EventEmitter, Output, inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import {
  MEPToolbarItem,
  SharedUserInterfaceMepToolbarModule,
  getPrimaryToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { featureScopeName } from '../../../transloco.scope';

@Component({
  selector: 'mep-models-page-toolbar',
  imports: [SharedUserInterfaceMepToolbarModule],
  templateUrl: './models-page-toolbar.component.html',
  styleUrls: ['./models-page-toolbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModelsPageToolbarComponent {
  private readonly translocoService = inject(TranslocoService);

  @Output() readonly addModelClicked = new EventEmitter<void>();

  readonly toolbarItems: MEPToolbarItem[] = [
    getPrimaryToolbarItem({
      id: 'addModel',
      text: this.translocoService.translate(`${featureScopeName}.newModelList.addModel`),
      itemClicked: () => this.addModelClicked.emit(),
    }),
  ];
}
