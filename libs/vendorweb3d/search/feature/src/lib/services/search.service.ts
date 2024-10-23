import { Injectable } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { TreeNode, TreeViewNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  resetTreeView = new BehaviorSubject<boolean>(false);
  constructor(private searchFacade: Vendorweb3dSearchFacade) {}

  loadTreeData(): void {
    this.searchFacade.loadTreeData();
  }

  loadSchedule(path: string): void {}

  transformNodes(nodes: TreeNode[], parentId: string | null): TreeViewNode[] {
    return nodes.map((node, index) => ({
      parentId: parentId,
      id: parentId ? `${parentId}/${index}` : index.toString(),
      text: node.name,
      hasItems: !!node.folders?.length,
      isLeaf: !node.folders,
      schedulePath: !node.folders ? node.path : null,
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
    return null;
  }

  setResetTreeView(): void {
    this.resetTreeView.next(true);
  }
}
