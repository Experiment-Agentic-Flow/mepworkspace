import { Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { computeTopBoundaryOrderKey, materializeSequentialBaseline, sortNodesByOrderKey } from '@hcworkspace/hcui/wbs/util';
import { Guid } from 'guid-typescript';
import { Observable, Observer, filter, map, raceWith, take } from 'rxjs';
import { cloneDeep } from 'lodash';

@Injectable()
export class WbsTagsService {
  private categoryDetails: { id: string; name: string; treeName: string; forestId: string };
  private deletedWbsNodes: WbsNode[] = [];
  private defaultTagsCopies: WbsNode[];
  private wbsNodes: WbsNode[];

  constructor(private wbsFacade: WbsFacade) {
    this.wbsFacade.selectedCategory$
      .pipe(takeUntilDestroyed())
      .subscribe((selectedCategory) => (this.categoryDetails = selectedCategory));

    this.wbsFacade.deletedWbsNodes$.pipe(takeUntilDestroyed()).subscribe((deletedWbsNodes) => {
      this.deletedWbsNodes = cloneDeep(deletedWbsNodes);
    });

    this.wbsFacade.defaultNodeCopies$.pipe(takeUntilDestroyed()).subscribe((defaultNodeCopies) => {
      this.defaultTagsCopies = cloneDeep(defaultNodeCopies);
    });

    this.wbsFacade.wbsNodes$.pipe(takeUntilDestroyed()).subscribe((wbsNodes) => {
      this.wbsNodes = cloneDeep(wbsNodes);
    });
  }
  onSaveTag(tag: { name: string }) {
    let newTag: WbsNode = {
      id: Guid.create().toString(),
      nodeName: tag.name.trim(),
      forestId: this.categoryDetails.forestId,
      treeId: this.categoryDetails.id,
      deleted: false,
    };

    //Check if the node being inserted was either a deleted customer node or a deleted default node.
    //If it is then it is a node to be reactivated so set it to deleted=false otherwise it is a completely new node.
    const nodeForReactivation =
      this.deletedWbsNodes.find((node) => node.nodeName === newTag.nodeName && node.treeId === newTag.treeId) ||
      this.defaultTagsCopies.find(
        (node) => node.nodeName === newTag.nodeName && node.deleted === true && node.treeId === newTag.treeId
      );
    if (nodeForReactivation != null) {
      newTag = nodeForReactivation;
      newTag.deleted = false;
    }

    //A newly added tag always appears at the top of its category's order (AC3). If the category has never
    //had an orderKey assigned, materialize a whole-number decimal baseline first (A9) so a real top-of-list
    //neighbor exists to halve; the materialized siblings are persisted alongside the new tag in one call.
    const existingNodes = sortNodesByOrderKey(cloneDeep(this.wbsNodes ?? []));
    let materializedSiblings: WbsNode[] = [];
    if (existingNodes.length > 0 && existingNodes.every((node) => node.orderKey == null)) {
      materializeSequentialBaseline(existingNodes);
      materializedSiblings = existingNodes;
    }
    newTag.orderKey = existingNodes.length > 0 ? computeTopBoundaryOrderKey(existingNodes[0].orderKey) : 1;

    this.wbsFacade.bulkUpdateNodes(
      [...materializedSiblings, newTag],
      this.categoryDetails.forestId,
      this.categoryDetails.id
    );
  }

  onDeleteTag(tagId: string) {
    let nodeToBeDeleted: WbsNode;
    const selectedNode: WbsNode = this.wbsNodes.find((tag) => tag.id === tagId);

    if (selectedNode.forestId === this.categoryDetails.forestId) {
      selectedNode.deleted = true;
      nodeToBeDeleted = selectedNode;
    } else {
      //if the forest of the selected node is different from the customer forest, the node deleted is the default one
      let defaultNode: WbsNode;
      const existingDefaultNode = this.defaultTagsCopies.find((node) => node.id === selectedNode.id);
      if (existingDefaultNode != null) {
        defaultNode = { ...existingDefaultNode };
        defaultNode.deleted = true;
      } else {
        //if the node doesn't exist, the node will be created first and then updated as a deleted node
        //initially, the deleted property is set to false
        defaultNode = {
          id: selectedNode.id,
          nodeName: selectedNode.nodeName,
          forestId: this.categoryDetails.forestId,
          treeId: selectedNode.treeId,
          deleted: false,
          isDefaultNodeCopy: true,
        };
      }

      nodeToBeDeleted = defaultNode;
    }
    this.wbsFacade.bulkUpdateNodes([nodeToBeDeleted], this.categoryDetails.forestId, nodeToBeDeleted.treeId);
  }

  convertToPromise<T, U>(success$: Observable<T>, failure$: Observable<U>) {
    return new Promise((resolve, reject) => {
      const observer: Observer<any> = {
        next: (item: T) => resolve(item),
        error: (e) => reject(e),
        complete: () => {},
      };
      const failureWithError$ = failure$.pipe(
        map(() => {
          throw new Error('Failure');
        })
      );
      success$.pipe(raceWith(failureWithError$), take(1)).subscribe(observer);
    });
  }

  convertToPromiseForRemove(success$: Observable<WbsNode>, failure$: Observable<WbsNode>) {
    return new Promise<void>((resolve, reject) => {
      const observer: Observer<any> = {
        next: () => resolve(),
        error: (e) => reject(e),
        complete: () => {},
      };
      const failureWithError$ = failure$.pipe(
        map(() => {
          throw new Error('Failure');
        })
      );
      success$.pipe(raceWith(failureWithError$), take(1)).subscribe(observer);
    });
  }

  getTagCreatedSuccess() {
    return this.wbsFacade.tagCreatedSuccess$.pipe(filter((item) => !!item));
  }

  getTagCreatedFailure() {
    return this.wbsFacade.tagCreatedFailure$.pipe(filter((item) => !!item));
  }

  getTagDeletedSuccess() {
    return this.wbsFacade.tagDeletedSuccess$.pipe(filter((tagId) => !!tagId));
  }

  getTagDeletedFailure() {
    return this.wbsFacade.tagDeletedFailure$.pipe(filter((tagId) => !!tagId));
  }
}
