import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbar } from "@angular/material/toolbar";
import { RouterModule } from "@angular/router";
import { TranslocoDirective } from '@jsverse/transloco';
import { BulkEditApplyService, BulkEditFacade } from '@hcworkspace/electricaldomain/bulkedit/data-access';

@Component({
  selector: 'ed-bulkedit',
  imports: [CommonModule, MatToolbar, RouterModule, TranslocoDirective],
  templateUrl: './bulkedit.component.html',
  styleUrls: ['./bulkedit.component.scss'],
})
export class BulkEditComponent {
  private readonly applyService = inject(BulkEditApplyService);
  private readonly bulkEditFacade = inject(BulkEditFacade);

  readonly applying = this.bulkEditFacade.batchApplyingSignal;
  readonly updating = this.bulkEditFacade.batchUpdatingSignal;
  readonly modifiedCableIds = this.bulkEditFacade.modifiedCableIdsSignal;

  // Disable the Apply button when applying or when a batch update is in-flight
  readonly applyDisabled = computed(() => this.applying() || this.updating() || this.modifiedCableIds().length === 0);

  onApplyClick(): void {
    this.applyService.triggerApply();
  }
}
