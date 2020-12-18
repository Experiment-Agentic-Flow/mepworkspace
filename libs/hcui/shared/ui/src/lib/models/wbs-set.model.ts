import { Observable } from 'rxjs';
import { of } from 'rxjs';

export interface WbsSet {
  nodeId: string;
  nodeName: string;
  treeId: string;
  treeName: string;
  forestId: string;
  context: string;
}

export const wbsSetMockItems$: Observable<WbsSet[]> = of([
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
