import { Component, Input, OnInit } from '@angular/core';
import { NgSelectComponent } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-wbs-tag-select',
  standalone: true,
  imports: [FormsModule, NgSelectComponent],
  templateUrl: './wbs-tag-select.component.html',
  styleUrl: './wbs-tag-select.component.scss',
})
export class WbsTagSelectComponent implements OnInit {
  @Input() workBreakdownTree: WorkBreakdownTree;

  private readonly wbsNodes = toSignal(this.wbsFacade.wbsNodes$);
  wbsNodesByTreeId: WbsNode[] = [];

  constructor(private wbsFacade: WbsFacade) {}

  ngOnInit(): void {
    this.wbsNodesByTreeId = this.wbsNodes().filter((item) => item.treeId === this.workBreakdownTree.id);
  }
}
