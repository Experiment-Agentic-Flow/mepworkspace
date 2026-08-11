import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';
import {
  ModusWcButton,
  ModusWcIcon,
  ModusWcDropdownMenu,
  ModusWcButtonGroup,
} from '@trimble-oss/moduswebcomponents-angular';
import { FabuiModusWcSwitch } from '@hcworkspace/fabui/shared/common/ui';

@Component({
  selector: 'fabui-mode-settings-viewer-3d',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoModule, ModusWcButton, ModusWcIcon, ModusWcDropdownMenu, ModusWcButtonGroup, FabuiModusWcSwitch],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './mode-settings-viewer-3d.component.html',
  styleUrls: ['./mode-settings-viewer-3d.component.scss'],
})
export class ModeSettingsViewer3dComponent {}
