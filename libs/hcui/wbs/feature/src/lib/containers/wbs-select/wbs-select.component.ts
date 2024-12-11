import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { WbsTagSelectComponent } from '../../components/wbs-tag-select/wbs-tag-select.component';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-wbs-select',
  standalone: true,
  imports: [CommonModule, TranslocoModule, WbsTagSelectComponent],
  templateUrl: './wbs-select.component.html',
  styleUrl: './wbs-select.component.scss',
})
export class WbsSelectComponent {
  constructor(
    private wbsStateService: WbsStateService,
    private translocoService: TranslocoService
  ) {}

  private readonly estimateWbsTreeList = toSignal(this.wbsStateService.estimateWbsTreeList$);
  readonly translationKeysNode = 'workBreakdownStructure.treeNames';
  workBreakdownTrees: WorkBreakdownTree[] = [];

  ngOnInit(): void {
    this.workBreakdownTrees = this.estimateWbsTreeList().sort((a, b) =>
      this.getTranslatedWorkBreakdownTreeName(a.name).localeCompare(this.getTranslatedWorkBreakdownTreeName(b.name))
    );
  }

  getTranslatedWorkBreakdownTreeName(workBreakdownTreeName: string): string {
    return this.translocoService.translate(this.translationKeysNode + '.' + workBreakdownTreeName);
  }
}
