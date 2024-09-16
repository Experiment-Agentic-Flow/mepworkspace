import { Injectable } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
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
      hasItems: node.folders && node.folders.length > 0,
    }));
  }

  getChildren(nodeMap: TreeNode[], parentNode: any): TreeViewNode[] {
    if (!parentNode) {
      return this.transformNodes(nodeMap, null);
    }

    const id = parentNode?.itemData.id;
    const ids = id.includes('/') ? id.split('/') : [id];
    let currentNode = nodeMap;

    for (let i = 0; i < ids.length; i++) {
      const currentId = ids[i];
      const index = parseInt(currentId, 10);

      if (i === ids.length - 1) {
        if (index >= 0 && index < currentNode.length) {
          return this.transformNodes(currentNode[index].folders, id);
        }
      } else {
        if (index >= 0 && index < currentNode.length) {
          currentNode = currentNode[index].folders;
        }
      }
    }
  }
}
