import { tap } from 'rxjs/operators';
import { Observable, of } from 'rxjs';
import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { WbsSet } from '../../models/wbs-set.model';

@Component({
  selector: 'mep-work-breakdown-selection',
  templateUrl: './work-breakdown-selection.component.html',
  styleUrls: ['./work-breakdown-selection.component.scss']
})
export class WorkBreakdownSelectionComponent implements OnInit {
  @Input() form: FormGroup;

  initialItems$: Observable<WbsSet[]> = of([
    {
      forestId: 'customer_forest',
      nodeId: 'node1',
      nodeName: 'System 3',
      treeId: 'wbs_1',
      treeName: 'Work Breakdown Structure',
      context: 'customer'
    },
    {
      forestId: 'customer_forest',
      nodeId: 'node2',
      nodeName: 'Office Area',
      treeId: 'wbs_1',
      treeName: 'Work Breakdown Structure',
      context: 'customer'
    },
    {
      forestId: 'customer_forest',
      nodeId: 'node3',
      nodeName: 'Level 1',
      treeId: 'wbs_1',
      treeName: 'Work Breakdown Structure',
      context: 'customer'
    }
  ]);

  items$: Observable<WbsSet[]>;

  constructor() {
    this.items$ = this.initialItems$.pipe(tap(items => items.sort((a, b) => (a.nodeName < b.nodeName ? -1 : 1))));
  }

  ngOnInit() {}
}
