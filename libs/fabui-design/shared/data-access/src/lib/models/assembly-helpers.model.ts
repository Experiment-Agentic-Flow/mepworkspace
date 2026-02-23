/**
 * Assembly Helper Functions
 *
 * Utility functions for working with IFabItem hierarchies,
 * adapted from Connect2Fab FabItemHelper.
 */

import { DomainType, FabItemType, IFabItem, ModelInfo } from './assembly.model';

/**
 * FabItem Helper - static utility methods for IFabItem operations
 */
export class FabItemHelper {
  /**
   * Check if node is a work package
   */
  static isWorkPackage(node: IFabItem | undefined): boolean {
    return node?.fabItemType === 'wp';
  }

  /**
   * Get the model parent of any node
   */
  static getModelParent(node: IFabItem | undefined): IFabItem | undefined {
    if (node) {
      if (node.fabItemType === 'model') {
        return node;
      }
      return this.getModelParent(node.parent);
    }
    return undefined;
  }

  /**
   * Get the assembly parent of any node
   */
  static getAssemblyParent(node: IFabItem | undefined): IFabItem | undefined {
    if (node) {
      if (node.fabItemType === 'assembly') {
        return node;
      }
      return this.getAssemblyParent(node.parent);
    }
    return undefined;
  }

  /**
   * Get the domain parent of any node
   */
  static getDomainParent(node: IFabItem | undefined): IFabItem | undefined {
    if (node) {
      if (node.fabItemType === 'domain') {
        return node;
      }
      return this.getDomainParent(node.parent);
    }
    return undefined;
  }

  /**
   * Get the topmost parent (root)
   */
  static getTopParent(node: IFabItem | undefined): IFabItem | undefined {
    if (node?.parent) {
      return this.getTopParent(node.parent);
    }
    return node;
  }

  /**
   * Get path from node to root as array of names
   */
  static getPath(node: IFabItem | undefined): string[] {
    if (
      node &&
      (node.fabItemType === 'assembly' || node.fabItemType === 'category')
    ) {
      const parentPath = this.getPath(node.parent);
      parentPath.push(node.name);
      return parentPath;
    }
    return [];
  }

  /**
   * Combine path array into string
   */
  static combinePath(value: string[]): string {
    if (!value) {
      return '';
    }
    return value.join('\\');
  }

  /**
   * Split path string into array
   */
  static splitPath(value: string): string[] {
    if (value === '') {
      return [];
    }
    return value.split('\\');
  }

  /**
   * Check if path is equal to or sub-path of check path
   */
  static isEqualsOrSubPath(path: string, check: string): boolean {
    const pathArr = this.splitPath(path);
    const checkArr = this.splitPath(check);
    if (checkArr.length < pathArr.length) {
      return false;
    }
    for (let i = 0; i < pathArr.length; i++) {
      if (pathArr[i] !== checkArr[i]) {
        return false;
      }
    }
    return true;
  }

  /**
   * Get all nodes including children (flattened)
   */
  static getNodeWithChildren(
    node: IFabItem | undefined,
    sorted = false
  ): IFabItem[] {
    const result: IFabItem[] = [];
    if (node) {
      result.push(node);
      if (node.children) {
        const children = sorted
          ? this.getSortedNodes(node.children)
          : node.children;
        for (const child of children) {
          result.push(...this.getNodeWithChildren(child, sorted));
        }
      }
    }
    return result;
  }

  /**
   * Get all assemblies under a node
   */
  static getAssemblies(node: IFabItem | undefined, sorted = false): IFabItem[] {
    return this.getNodeWithChildren(node, sorted).filter(
      (n) => n.fabItemType === 'assembly'
    );
  }

  /**
   * Get all work packages under a node
   */
  static getWorkPackages(node: IFabItem | undefined): IFabItem[] {
    return this.getNodeWithChildren(node).filter(
      (n) => n.fabItemType === 'wp'
    );
  }

  /**
   * Get all element IDs under a node (recursively)
   */
  static getItemIds(node: IFabItem | undefined): string[] {
    const fabItems = this.getNodeWithChildren(node).filter((n) => n.itemIds);
    const result: string[] = [];
    for (const fabItem of fabItems) {
      result.push(...(fabItem.itemIds || []));
    }
    return result;
  }

  /**
   * Sort nodes by type and name
   */
  static getSortedNodes(nodes: IFabItem[] | undefined): IFabItem[] {
    if (!nodes) {
      return [];
    }
    return [...nodes].sort((node1, node2) => {
      const n1 = this.getTypeSortNumber(node1);
      const n2 = this.getTypeSortNumber(node2);

      if (n1 !== n2) {
        return n1 - n2;
      }

      if (node1.fabItemType === 'domain' && node2.fabItemType === 'domain') {
        return this.getDomainSortNumber(node1) - this.getDomainSortNumber(node2);
      }

      const str1 = node1.name?.toLowerCase() || '';
      const str2 = node2.name?.toLowerCase() || '';

      return str1.localeCompare(str2);
    });
  }

  private static getTypeSortNumber(node: IFabItem): number {
    if (node.fabItemType === 'assembly') {
      return 1;
    }
    return 0;
  }

  private static getDomainSortNumber(node: IFabItem): number {
    switch (node.domain) {
      case DomainType.Duct:
        return 0;
      case DomainType.Electrical:
        return 1;
      case DomainType.Pipe:
        return 2;
      default:
        return 10;
    }
  }

  /**
   * Get items by model and domain
   */
  static getFabItemsByModelAndDomain(
    modelItems: IFabItem[],
    modelId: string,
    domain: DomainType
  ): IFabItem[] | undefined {
    const modelItem = modelItems.find((m) => m.modelInfo?.modelId === modelId);
    if (!modelItem) {
      return undefined;
    }

    const domainItem = modelItem.children?.find((d) => d.domain === domain);
    if (!domainItem) {
      return undefined;
    }

    return domainItem.children;
  }

  /**
   * Find item by path in children
   */
  static getItem(items: IFabItem[] | undefined, path: string[]): IFabItem | undefined {
    if (!items || path.length === 0) {
      return undefined;
    }

    for (const item of items) {
      if (item.name === path[0]) {
        if (path.length === 1) {
          return item;
        }
        const remaining = path.slice(1);
        return this.getItem(item.children, remaining);
      }
    }
    return undefined;
  }

  /**
   * Find item by ID in hierarchy
   */
  static findById(items: IFabItem[] | undefined, id: string): IFabItem | undefined {
    if (!items) {
      return undefined;
    }
    for (const item of items) {
      if (item.id === id) {
        return item;
      }
      const found = this.findById(item.children, id);
      if (found) {
        return found;
      }
    }
    return undefined;
  }

  /**
   * Clone a FabItem (deep for children)
   */
  static cloneFabItem(x: {
    item: IFabItem;
    parent?: IFabItem;
    withChildren: boolean;
  }): IFabItem {
    const clone: IFabItem = {
      fabItemType: x.item.fabItemType,
      id: x.item.id,
      name: x.item.name,
    };

    // Copy simple properties
    const propNames: (keyof IFabItem)[] = [
      'modelInfo',
      'assemblyColor',
      'orgId',
      'drawingId',
      'domain',
      'workPackageId',
      'deliveryDate',
      'createdBy',
      'createdDate',
      'sxExportDate',
      'totalWeight',
      'dimensions',
      'partCount',
    ];

    for (const propName of propNames) {
      if (Object.prototype.hasOwnProperty.call(x.item, propName)) {
        // Using explicit any cast for dynamic property assignment
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (clone as any)[propName] = x.item[propName];
      }
    }

    if (Object.prototype.hasOwnProperty.call(x.item, 'parent')) {
      clone.parent = x.parent;
    }
    if (Object.prototype.hasOwnProperty.call(x.item, 'itemIds')) {
      clone.itemIds = [...(x.item.itemIds || [])];
    }
    if (Object.prototype.hasOwnProperty.call(x.item, 'fabDataAssembly')) {
      clone.fabDataAssembly = x.item.fabDataAssembly
        ? { ...x.item.fabDataAssembly }
        : undefined;
    }
    if (x.withChildren && Object.prototype.hasOwnProperty.call(x.item, 'children')) {
      clone.children = this.cloneFabItems({
        items: x.item.children || [],
        parent: clone,
        withChildren: x.withChildren,
      });
    }
    return clone;
  }

  /**
   * Clone array of FabItems
   */
  static cloneFabItems(x: {
    items: IFabItem[];
    parent?: IFabItem;
    withChildren: boolean;
  }): IFabItem[] {
    return x.items.map((item) =>
      this.cloneFabItem({
        item,
        parent: x.parent,
        withChildren: x.withChildren,
      })
    );
  }

  /**
   * Check if a FabItem can be modified (has orgId)
   */
  static canModifyFabItem(fabItem: IFabItem | undefined): boolean {
    if (!fabItem) {
      return false;
    }
    if (fabItem.fabItemType !== 'assembly' && fabItem.fabItemType !== 'category') {
      return false;
    }
    if (fabItem.orgId === undefined) {
      return false;
    }
    if (fabItem.children) {
      for (const child of fabItem.children) {
        if (this.canModifyFabItem(child) === false) {
          return false;
        }
      }
    }
    return true;
  }

  /**
   * Generate a unique ID for a new item
   */
  static generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
  }

  /**
   * Get assembly string identifier (modelId/domain/path)
   */
  static getAssemblyString(node: IFabItem): string {
    const pathArr = this.getPath(node);
    const modelItem = this.getModelParent(node);
    if (!modelItem) {
      return '';
    }
    const domainItem = this.getDomainParent(node);
    if (!domainItem) {
      return '';
    }
    let result = `${modelItem.modelInfo?.modelId}/${this.getShortDomainString(domainItem.domain)}`;
    for (const pathItem of pathArr) {
      result = `${result}/${pathItem}`;
    }
    return result;
  }

  /**
   * Get short domain string
   */
  static getShortDomainString(domain: DomainType | undefined): string {
    switch (domain) {
      case DomainType.Pipe:
        return 'P';
      case DomainType.Duct:
        return 'D';
      case DomainType.Electrical:
        return 'E';
      default:
        return 'X';
    }
  }
}

