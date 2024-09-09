import { Injectable } from '@angular/core';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  constructor() {}

  transformNodes(nodeMap: TreeNode[]) {
    return nodeMap.map((node) => ({
      schedules: node.schedules,
      name: node.name,
      hasItems: node.folders && node.folders.length > 0,
    }));
  }
}
