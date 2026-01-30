import { Injectable } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { TreeNode, TreeViewNode, ParentNode } from '@hcworkspace/vendorweb3d/search/model';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  resetTreeView = new BehaviorSubject<boolean>(false);
  constructor(private readonly searchFacade: Vendorweb3dSearchFacade) {}

  loadTreeData(isBasicTreeStructure: boolean): void {
    this.searchFacade.loadTreeData(isBasicTreeStructure);
  }

  transformNodes(nodes: TreeNode[], parentId: string | null): TreeViewNode[] {
    return nodes.map((node, index) => ({
      parentId: parentId,
      id: parentId ? `${parentId}/${index}` : index.toString(),
      text: node.name,
      hasItems: !!node.folders?.length,
      schedulePath: !node.folders ? node.path : null,
      manufProductLine: node.manufProductLine,
    }));
  }

  getChildren(nodeMap: TreeNode[], parentNode: ParentNode): TreeViewNode[] {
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
