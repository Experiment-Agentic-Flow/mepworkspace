import { TestBed, fakeAsync, tick } from "@angular/core/testing";
import { WbsFacade } from "@hcworkspace/hcui/wbs/data-access";
import { BehaviorSubject, EMPTY, of } from "rxjs";
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { WbsTagsService } from "./wbs-tags.service";
import { DiscriminatorIndustry } from "@hcworkspace/data-models/estimate-models";
import { Guid } from "guid-typescript";
import { WbsNode } from "@hcworkspace/hcui/wbs/model";

describe('WbsTagsService', () => {
    const wbsFacadeStub: WbsFacade = <any>{
        wbsNodes$: of([]),
        defaultNodeCopies$: of([]),
        deletedWbsNodes$: of([]),
        selectedCategory$: EMPTY,
        tagCreatedSuccess$: of(false),
        tagCreatedFailure$: of(false),
        tagDeletedSuccess$: of(false),
        tagDeletedFailure$: of(false),
        bulkUpdateNodes() { },
      };
      
    beforeEach(() => {
        TestBed.configureTestingModule({
          imports: [HttpClientTestingModule],
          providers: [
            WbsTagsService,
            { provide: WbsFacade, useFactory: () => wbsFacadeStub },
          ],
        });
      });
      
    describe('onSaveTag', () => {
        it('should create a new node with the name provided if it is not a deleted one', () => {
            const wbsFacade = TestBed.inject(WbsFacade);
            const bulkUpdateNodespy = spyOn(wbsFacade, 'bulkUpdateNodes');
            const expectedSelectedCategory = {
                id: '1',
                name: 'categor1',
                treeName: 'wbsCategory1',
                forestId: 'companyForest1',
                industry: DiscriminatorIndustry.Electrical,
            };
            wbsFacade.selectedCategory$ = of(expectedSelectedCategory);
            wbsFacade.defaultNodeCopies$ = of([]);
            wbsFacade.deletedWbsNodes$ = of([]);

            const tagId = '4321';
            Guid.create = jasmine.createSpy('create').and.returnValue(tagId);

            const subject = TestBed.inject(WbsTagsService);

            const tagName = 'newTag1';
            subject.onSaveTag({ name: tagName });

            const expectedNewTag: WbsNode = {
                id: tagId,
                nodeName: tagName,
                treeId: expectedSelectedCategory.id,
                forestId: expectedSelectedCategory.forestId,
                deleted: false,
            };
            expect(bulkUpdateNodespy).toHaveBeenCalledWith(
                [expectedNewTag],
                expectedSelectedCategory.forestId,
                expectedSelectedCategory.id
            );
        });

        it('should reactivate the node with the given name if it is a deleted customer node', () => {
            const expectedSelectedCategory = {
                id: '1',
                name: 'categor1',
                treeName: 'wbsCategory1',
                forestId: 'companyForest1',
                industry: DiscriminatorIndustry.Electrical,
            };
            const deletedWbsNode: WbsNode = {
                id: '32',
                nodeName: 'tag1',
                treeId: expectedSelectedCategory.id,
                forestId: expectedSelectedCategory.forestId,
                deleted: true,
                isDefaultNodeCopy: false,
            };

            const wbsFacade = TestBed.inject(WbsFacade);
            wbsFacade.selectedCategory$ = of(expectedSelectedCategory);
            wbsFacade.deletedWbsNodes$ = of([deletedWbsNode]);
            wbsFacade.defaultNodeCopies$ = of([]);
            const bulkUpdateNodespy = spyOn(wbsFacade, 'bulkUpdateNodes');

            const subject = TestBed.inject(WbsTagsService);

            const expectedReactivatedNode = {
                id: deletedWbsNode.id,
                nodeName: deletedWbsNode.nodeName,
                treeId: expectedSelectedCategory.id,
                forestId: expectedSelectedCategory.forestId,
                deleted: false,
                isDefaultNodeCopy: false,
            };

            subject.onSaveTag({ name: deletedWbsNode.nodeName });

            expect(bulkUpdateNodespy).toHaveBeenCalledWith(
                [expectedReactivatedNode],
                expectedSelectedCategory.forestId,
                expectedSelectedCategory.id
            );
        });

        it('should reactivate the node with the given name if it is a default deleted node', () => {
            const expectedSelectedCategory = {
                id: '1',
                name: 'categor1',
                treeName: 'wbsCategory1',
                forestId: 'companyForest1',
                industry: DiscriminatorIndustry.Electrical,
            };
            const defaultWbsNodeCopy: WbsNode = {
                id: '675',
                nodeName: 'tagDef1',
                treeId: expectedSelectedCategory.id,
                forestId: expectedSelectedCategory.forestId,
                deleted: true,
                isDefaultNodeCopy: true,
            };

            const wbsFacade = TestBed.inject(WbsFacade);
            wbsFacade.selectedCategory$ = of(expectedSelectedCategory);
            wbsFacade.deletedWbsNodes$ = of([]);
            wbsFacade.defaultNodeCopies$ = of([defaultWbsNodeCopy]);
            const bulkUpdateNodespy = spyOn(wbsFacade, 'bulkUpdateNodes');

            const subject = TestBed.inject(WbsTagsService);

            const expectedReactivatedNode = {
                id: defaultWbsNodeCopy.id,
                nodeName: defaultWbsNodeCopy.nodeName,
                treeId: expectedSelectedCategory.id,
                forestId: expectedSelectedCategory.forestId,
                deleted: false,
                isDefaultNodeCopy: defaultWbsNodeCopy.isDefaultNodeCopy,
            };

            subject.onSaveTag({ name: defaultWbsNodeCopy.nodeName });

            expect(bulkUpdateNodespy).toHaveBeenCalledWith(
                [expectedReactivatedNode],
                expectedSelectedCategory.forestId,
                expectedSelectedCategory.id
            );
        });
    });

    describe('onDeleteTag', () => {
        it('should delete a company tag', () => {
            const deletedTag: WbsNode = {
              id: '1',
              nodeName: 'rewbs1',
              treeId: 'tr1',
              forestId: 'fr1',
              deleted: false,
            };
      
            const wbsFacade = TestBed.inject(WbsFacade);
            const bulkUpdateNodespy = spyOn(wbsFacade, 'bulkUpdateNodes');
      
            wbsFacade.wbsNodes$ = of([
              <any>{
                id: '1',
                nodeName: 'rewbs1',
                treeId: 'tr1',
                forestId: 'fr1',
                deleted: false,
              },
              <any>{
                id: '2',
                nodeName: 'rewbs2',
                treeId: 'tr2',
                forestId: 'fr1',
                deleted: false,
              }]);
      
            const tagDeletedSuccessSubject = new BehaviorSubject(null);
            wbsFacade.tagDeletedSuccess$ = tagDeletedSuccessSubject.asObservable();
            const tagDeletedFailureSubject = new BehaviorSubject(null);
            wbsFacade.tagDeletedFailure$ = tagDeletedFailureSubject.asObservable();
            wbsFacade.selectedCategory$ = of({
              id: '1',
              name: 'categor1',
              treeName: 'wbsCategory1',
              forestId: 'fr1',
              industry: DiscriminatorIndustry.Electrical,
            });

            const subject = TestBed.inject(WbsTagsService);
      
            const expectedDeletedTag: WbsNode = {
              id: deletedTag.id,
              nodeName: deletedTag.nodeName,
              treeId: deletedTag.treeId,
              forestId: deletedTag.forestId,
              deleted: true,
            };

            subject.onDeleteTag(deletedTag.id);
      
            tagDeletedSuccessSubject.next(deletedTag);
      
            expect(bulkUpdateNodespy).toHaveBeenCalledWith(
              [expectedDeletedTag],
              expectedDeletedTag.forestId,
              expectedDeletedTag.treeId
            );
          });

          it('should delete a tag', () => {
            const deletedTag: WbsNode = {
              id: '1234',
              nodeName: 'rewbs1',
              treeId: 'tr1',
              forestId: 'forestId1',
              deleted: false,
            };
      
            const wbsFacade = TestBed.inject(WbsFacade);
            const bulkUpdateNodespy = spyOn(wbsFacade, 'bulkUpdateNodes');
      
            wbsFacade.wbsNodes$ = of([
              <any>{
                id: '1',
                nodeName: 'rewbs1',
                treeId: 'tr1',
                forestId: 'forestId3',
                deleted: false,
              },
              <any>{
                id: '1234',
              nodeName: 'rewbs1',
              treeId: 'tr1',
              forestId: 'forestId1',
              deleted: false,
              }]);
      
            const expectedDefaultNodeCopies = [
                <WbsNode>{ id: '123', nodeName: 'node1', treeId: 'tr1', forestId: 'forestId3' },
                <WbsNode>{ id: '2', nodeName: 'a2', treeId: 't2', forestId: 'forestId3' },
                <WbsNode>{ id: '3', nodeName: 'a3', treeId: 't3', forestId: 'forestId3' },
              ];
            wbsFacade.defaultNodeCopies$ = of(expectedDefaultNodeCopies);
      
            const tagDeletedSuccessSubject = new BehaviorSubject(null);
            wbsFacade.tagDeletedSuccess$ = tagDeletedSuccessSubject.asObservable();
            const tagDeletedFailureSubject = new BehaviorSubject(null);
            wbsFacade.tagDeletedFailure$ = tagDeletedFailureSubject.asObservable();
            const categoryDetails = {
              id: '1',
              name: 'categor1',
              treeName: 'wbsCategory1',
              forestId: 'forestId3',
              industry: DiscriminatorIndustry.Electrical,
            };
            wbsFacade.selectedCategory$ = of(categoryDetails);
            const subject = TestBed.inject(WbsTagsService);
      
            const expectedDeletedTag: WbsNode = {
              id: deletedTag.id,
              nodeName: deletedTag.nodeName,
              treeId: deletedTag.treeId,
              forestId: categoryDetails.forestId,
              deleted: false,
              isDefaultNodeCopy: true
            };
      
            
            subject.onDeleteTag(deletedTag.id);
      
            tagDeletedSuccessSubject.next(deletedTag);
      
            expect(bulkUpdateNodespy).toHaveBeenCalledWith(
              [expectedDeletedTag],
              expectedDeletedTag.forestId,
              expectedDeletedTag.treeId
            );
          });
      
          it('should delete a default tag', () => {
            const deletedTag: WbsNode = {
              id: '123',
              nodeName: 'node1',
              treeId: 'tr1',
              forestId: 'forestId4',
              deleted: false,
            };
      
            const wbsFacade = TestBed.inject(WbsFacade);
            const bulkUpdateNodespy = spyOn(wbsFacade, 'bulkUpdateNodes');
            wbsFacade.wbsNodes$ = of([
              <any>{
                id: '1',
                nodeName: 'rewbs1',
                treeId: 'tr1',
                forestId: 'forestId3',
                deleted: false,
              },
              <any>{
                id: '123',
                nodeName: 'node1',
                treeId: 'tr1',
                forestId: 'forestId4',
                deleted: false,
              },
            ]);
      
            const expectedDefaultNodeCopies = [
                <WbsNode>{ id: '123', nodeName: 'node1', treeId: 'tr1', forestId: 'forestId3' },
                <WbsNode>{ id: '2', nodeName: 'a2', treeId: 't2', forestId: 'forestId3' },
                <WbsNode>{ id: '3', nodeName: 'a3', treeId: 't3', forestId: 'forestId3' },
              ];
            wbsFacade.defaultNodeCopies$ = of(expectedDefaultNodeCopies);
      
            const tagDeletedSuccessSubject = new BehaviorSubject(null);
            wbsFacade.tagDeletedSuccess$ = tagDeletedSuccessSubject.asObservable();
            const tagDeletedFailureSubject = new BehaviorSubject(null);
            wbsFacade.tagDeletedFailure$ = tagDeletedFailureSubject.asObservable();
            wbsFacade.selectedCategory$ = of({
              id: '1',
              name: 'categor1',
              treeName: 'wbsCategory1',
              forestId: 'forestId3',
              industry: DiscriminatorIndustry.Electrical,
            });

            const subject = TestBed.inject(WbsTagsService);
      
            const expectedDeletedTag: WbsNode = {
              id: expectedDefaultNodeCopies[0].id,
              nodeName: expectedDefaultNodeCopies[0].nodeName,
              treeId: expectedDefaultNodeCopies[0].treeId,
              forestId: expectedDefaultNodeCopies[0].forestId,
              deleted: true
            };
      
            subject.onDeleteTag(deletedTag.id);

            tagDeletedSuccessSubject.next(deletedTag);
      
            expect(bulkUpdateNodespy).toHaveBeenCalledWith(
              [expectedDeletedTag],
              expectedDeletedTag.forestId,
              expectedDeletedTag.treeId
            );
          });
    });
});