import { Component, OnInit, Input } from '@angular/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { SharedLegacyUiModule } from '../../../../../../../legacy/ui/src/lib/shared-legacy-ui.module';
import { NgClass, NgIf, NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@ngneat/transloco';

@Component({
    selector: 'mep-hvac-manage-dialog',
    templateUrl: './manage-dialog.component.html',
    styleUrls: ['./manage-dialog.component.scss'],
    standalone: true,
    imports: [TranslocoModule, FormsModule, NgClass, SharedLegacyUiModule, NgIf, NgSelectModule, NgFor]
})
export class ManageDialogComponent implements OnInit {
  @Input() data: any;

  constructor() { }

  ngOnInit() {
  }
}
