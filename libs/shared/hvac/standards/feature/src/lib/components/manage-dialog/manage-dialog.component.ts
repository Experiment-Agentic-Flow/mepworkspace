import { Component, OnInit, Input } from '@angular/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgClass, NgIf, NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
    selector: 'mep-hvac-manage-dialog',
    templateUrl: './manage-dialog.component.html',
    styleUrls: ['./manage-dialog.component.scss'],
    standalone: true,
    imports: [TranslocoModule, FormsModule, NgClass, SharedLegacyUiModule, NgIf, NgSelectModule, NgFor],
    providers: [
      {
        provide: TRANSLOCO_SCOPE,
        useFactory: featureScopeFactory,
        multi: true,
      }
    ]
})
export class ManageDialogComponent implements OnInit {
  @Input() data: any;

  constructor() { }

  ngOnInit() {
  }
}
