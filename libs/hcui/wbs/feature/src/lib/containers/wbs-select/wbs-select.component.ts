import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { Subject, takeUntil } from 'rxjs';
import { WbsTagSelectComponent } from '../../components/wbs-tag-select/wbs-tag-select.component';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';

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

  private readonly unsubscribe$ = new Subject<void>();
  readonly translationKeysNode = 'workBreakdownStructure.treeNames';
  workBreakdownTrees: WorkBreakdownTree[] = [];

  ngOnInit(): void {
    this.wbsStateService.estimateWbsTreeList$.pipe(takeUntil(this.unsubscribe$)).subscribe((estimateWbsTreeList) => {
      this.workBreakdownTrees = estimateWbsTreeList.sort((a, b) =>
        this.getTranslatedWorkBreakdownTreeName(a.name).localeCompare(this.getTranslatedWorkBreakdownTreeName(b.name))
      );
    });
  }

  getTranslatedWorkBreakdownTreeName(workBreakdownTreeName: string): string {
    return this.translocoService.translate(this.translationKeysNode + '.' + workBreakdownTreeName);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
