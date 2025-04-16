import { CommonModule } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { WbsTagSelectComponent } from '../../components/wbs-tag-select/wbs-tag-select.component';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'mep-wbs-select',
  standalone: true,
  imports: [CommonModule, TranslocoModule, WbsTagSelectComponent],
  templateUrl: './wbs-select.component.html',
  styleUrl: './wbs-select.component.scss',
})
export class WbsSelectComponent {
  private hcuiEstimatesApi = inject(HcuiEstimatesApi);
  private translocoService = inject(TranslocoService);
  readonly isTitleVisible = input<boolean>(false);
  readonly useSuggestedTags = input<boolean>(false);
  readonly form = input<FormGroup>(new FormGroup({}));
  noWbsTagsFoundText = this.translocoService.translate('workBreakdownStructure.noTagsFound');

  wbsTreeList = computed<WorkBreakdownTree[]>(() => {
    return this.hcuiEstimatesApi
      .estimateWbsTreeList()
      .sort((a, b) => this.getTranslatedWbsTreeName(a.name).localeCompare(this.getTranslatedWbsTreeName(b.name)));
  });

  onWbsTagSelectionChanged() {
    if (this.form) {
      this.form().markAsDirty(); // mark the form as dirty
      this.form().updateValueAndValidity(); // trigger validation and notify subscribers
    }
  }

  private getTranslatedWbsTreeName(wbsTreeName: string): string {
    return this.translocoService.translate('workBreakdownStructure.treeNames.' + wbsTreeName);
  }
}
