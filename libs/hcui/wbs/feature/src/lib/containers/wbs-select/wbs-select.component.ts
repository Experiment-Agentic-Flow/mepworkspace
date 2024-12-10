import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { Subject, takeUntil } from 'rxjs';
import { WbsTagSelectComponent } from '../../components/wbs-tag-select/wbs-tag-select.component';
import { TranslocoModule } from '@ngneat/transloco';

@Component({
  selector: 'mep-wbs-select',
  standalone: true,
  imports: [CommonModule, TranslocoModule, WbsTagSelectComponent],
  templateUrl: './wbs-select.component.html',
  styleUrl: './wbs-select.component.scss',
})
export class WbsSelectComponent {
  constructor(private wbsStateService: WbsStateService) {}

  private readonly unsubscribe$ = new Subject<void>();
  workBreakdownTrees: WorkBreakdownTree[] = [];

  ngOnInit(): void {
    this.wbsStateService.estimateWbsTreeList$.pipe(takeUntil(this.unsubscribe$)).subscribe((estimateWbsTreeList) => {
      this.workBreakdownTrees = estimateWbsTreeList.sort((a, b) => b.name.localeCompare(a.name));
      
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
