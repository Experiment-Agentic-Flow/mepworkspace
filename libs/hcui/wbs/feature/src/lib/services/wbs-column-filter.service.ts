import { inject, Injectable } from '@angular/core';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import ArrayStore from 'devextreme/data/array_store';
import { featureScopeFactory, featureScopeName } from '../transloco.scope';

/**
 * Service to manage WBS filter data sources without triggering grid reconfiguration
 * This prevents detail grids from being destroyed when WBS data is updated
 */
@Injectable({ providedIn: 'root' })
export class WbsColumnFilterService {
  readonly NODE_VALUE_FIELD = 'nodeValue';
  readonly NODE_KEY_FIELD = 'nodeKey';

  private readonly hcuiWbsApi = inject(HcuiWbsApi);
  private readonly translocoService = inject(TranslocoService);
  private readonly translationScopes = inject<ProviderScope[]>(TRANSLOCO_SCOPE);

  // Store references to prevent recreation
  private wbsTreeFilterStores = new Map<string, ArrayStore>();

  constructor() {
    // Listen for WBS node creation events and update stores automatically
    this.hcuiWbsApi.createNodeSuccess$
      .pipe(
        takeUntilDestroyed(),
        map(() => this.hcuiWbsApi.lastCreatedNode()),
        filter((node) => !!node)
      )
      .subscribe((node) => {
        // Update the store for the affected tree
        this.refreshWbsTreeStore(node.treeId);
      });
  }

  getWbsNodeLookup(treeId: string): {
    dataSource: ArrayStore;
    valueExpr: string;
    displayExpr: string;
  } {
    return {
      dataSource: this.getWbsTreeNodeLookupData(treeId),
      valueExpr: 'nodeKey',
      displayExpr: 'nodeValue',
    };
  }

  /**
   * Get or create a node filter store for a specific WBS tree
   * @param dataField The WBS data field name
   * @param tree The WBS tree
   * @returns ArrayStore instance with filter data
   */
  private getWbsTreeNodeLookupData(treeId: string): ArrayStore {
    // Return existing store if available
    if (this.wbsTreeFilterStores.has(treeId)) {
      return this.wbsTreeFilterStores.get(treeId)!;
    }

    // Create a new store with initial data
    const initialNodes = this.getWbsNodesForTree(treeId);
    const store = new ArrayStore({
      data: initialNodes,
      key: 'nodeKey',
    });

    // Cache for repeated use
    this.wbsTreeFilterStores.set(treeId, store);

    return store;
  }

  /**
   * Update a WBS filter store with new data without modifying column configuration
   * @param treeId The WBS tree ID
   * @returns The updated store, or null if tree not found
   */
  private refreshWbsTreeStore(treeId: string): ArrayStore | null {
    const newData = this.getWbsNodesForTree(treeId);

    // Get or create the store for the wbs tree
    const store = this.getWbsTreeNodeLookupData(treeId);

    // Repopulate the store data instead of recreating it
    store.clear();
    newData.forEach((item) => store.insert(item));

    return store;
  }

  /**
   * Get filter tags for a WBS category
   * @param tree The WBS category
   * @returns Array of filter tag options
   */
  private getWbsNodesForTree(treeId: string): { nodeKey: string | number; nodeValue: string }[] {
    const allWbsNodes = this.hcuiWbsApi.wbsNodesList();
    const nodesForTree = allWbsNodes.filter((node) => node.treeId === treeId);

    const blankNode = {
      nodeKey: -1, // (Blank) value
      nodeValue: this.translocoService.translate('filter.blank', {}, 
        this.translationScopes.find(x => x.scope === featureScopeName).scope),
    };

    return [
      blankNode,
      ...nodesForTree.map((node) => ({
        nodeKey: node.nodeName,
        nodeValue: node.nodeName,
      })),
    ];
  }
}
