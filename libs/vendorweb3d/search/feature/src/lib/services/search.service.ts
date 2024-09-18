import { Injectable } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Schedule } from 'libs/vendorweb3d/search/model/src/lib/models/schedule.model';
import { TreeNode, TreeViewNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  constructor(private searchFacade: Vendorweb3dSearchFacade) {}

  loadTreeData(): void {
    this.searchFacade.loadTreeData();
  }

  loadSchedule(id: string): void {
    this.searchFacade.loadMaterialSchedule(id);
  }

  transformNodes(nodes: TreeNode[], parentId: string | null): TreeViewNode[] {
    return nodes.map((node, index) => ({
      schedules: node.schedules,
      parentId: parentId,
      id: parentId ? `${parentId}/${index}` : index.toString(),
      text: node.name,
      scheduleId: null,
      hasItems: !!(node.folders?.length || node.schedules?.length),
    }));
  }

  private transformSchedules(schedules: Schedule[], parentId: string): TreeViewNode[] {
    return schedules.map((schedule, scheduleIndex) => ({
      id: `${parentId}/${scheduleIndex}`,
      text: schedule.name,
      parentId: parentId,
      hasItems: false,
      schedules: [],
      scheduleId: schedule.id,
    }));
  }

  getChildren(nodeMap: TreeNode[], parentNode: any): TreeViewNode[] {
    if (!parentNode) {
      return this.transformNodes(nodeMap, null);
    }

    const id = parentNode?.itemData.id;
    const ids = id.includes('/') ? id.split('/') : [id];
    const targetNode = this.findTargetNode(nodeMap, ids);

    if (targetNode) {
      if (targetNode.schedules?.length) {
        return this.transformSchedules(targetNode.schedules, id);
      }
      return this.transformNodes(targetNode.folders, id);
    }
  }

  private findTargetNode(nodeMap: TreeNode[], ids: string[]): TreeNode | null {
    let currentNode = nodeMap;

    for (let i = 0; i < ids.length; i++) {
      const index = parseInt(ids[i], 10);
      if (index >= 0 && index < currentNode.length) {
        if (i === ids.length - 1) {
          return currentNode[index];
        }
        currentNode = currentNode[index].folders;
      }
    }
  }
}
