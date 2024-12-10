import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { NgSelectComponent } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-wbs-tag-select',
  standalone: true,
  imports: [FormsModule, NgSelectComponent],
  templateUrl: './wbs-tag-select.component.html',
  styleUrl: './wbs-tag-select.component.scss',
})
export class WbsTagSelectComponent implements OnInit, OnDestroy {
  @Input() workBreakdownTree: WorkBreakdownTree;
 
  private readonly unsubscribe$ = new Subject<void>();
  wbsNodes: WbsNode[] = [];
  
  constructor(private wbsFacade: WbsFacade) {}

  ngOnInit(): void {
    this.wbsFacade.wbsNodes$.pipe(takeUntil(this.unsubscribe$)).subscribe((wbsNodes) => {
      this.wbsNodes = wbsNodes.filter((item) => item.treeId === this.workBreakdownTree.id);      
    });
  }
 
  ngOnDestroy() {
    this.unsubscribe$.next();
  }  
}
