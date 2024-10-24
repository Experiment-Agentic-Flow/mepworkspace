import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-status-lookup-cell-template',
  templateUrl: './status-cell-lookup-template.component.html',
  styleUrls: ['./status-cell-lookup-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusLookupCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

}
