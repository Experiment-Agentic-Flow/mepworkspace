import { TestBed } from '@angular/core/testing';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { BehaviorSubject, EMPTY, mapTo, of, Subject, throwError, timer } from 'rxjs';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { WbsTagsService } from './wbs-tags.service';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { Guid } from 'guid-typescript';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { TestScheduler } from 'rxjs/testing';
import { MockService } from 'ng-mocks';

describe('WbsTagsService', () => {
  beforeEach(() => {
    const wbsFacadeStub = MockService(WbsFacade, {
      wbsNodes$: new Subject<WbsNode[]>(),
      defaultNodeCopies$: EMPTY,
      deletedWbsNodes$: EMPTY,
      selectedCategory$: EMPTY,
      tagCreatedSuccess$: EMPTY,
      tagCreatedFailure$: EMPTY,
      tagDeletedSuccess$: EMPTY,
      tagDeletedFailure$: EMPTY,
      bulkUpdateNodes: jest.fn(),
    });

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [WbsTagsService, { provide: WbsFacade, useFactory: () => wbsFacadeStub }],
    });
  });

  describe('onSaveTag', () => {
    it('should create a new node with the name provided if it is not a deleted one', () => {
      const wbsFacade = TestBed.inject(WbsFacade);
      const bulkUpdateNodespy = jest.spyOn(wbsFacade, 'bulkUpdateNodes');
      const expectedSelectedCategory = {
        id: '1',
        name: 'categor1',
        treeName: 'wbsCategory1',
        forestId: 'companyForest1',
        industry: Industry.Electrical,
      };
      wbsFacade.selectedCategory$ = of(expectedSelectedCategory);
      wbsFacade.defaultNodeCopies$ = of([]);
      wbsFacade.deletedWbsNodes$ = of([]);

      const tagId = '4321';
      Guid.create = jest.fn().mockReturnValue(tagId);

      const subject = TestBed.inject(WbsTagsService);

      const tagName = 'newTag1';
      subject.onSaveTag({ name: tagName });

      const expectedNewTag: WbsNode = {
        id: tagId,
        nodeName: tagName,
        treeId: expectedSelectedCategory.id,
        forestId: expectedSelectedCategory.forestId,
        deleted: false,
        orderKey: 1,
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
        industry: Industry.Electrical,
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
      const bulkUpdateNodespy = jest.spyOn(wbsFacade, 'bulkUpdateNodes');

      const subject = TestBed.inject(WbsTagsService);

      const expectedReactivatedNode = {
        id: deletedWbsNode.id,
        nodeName: deletedWbsNode.nodeName,
        treeId: expectedSelectedCategory.id,
        forestId: expectedSelectedCategory.forestId,
        deleted: false,
        isDefaultNodeCopy: false,
        orderKey: 1,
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
        industry: Industry.Electrical,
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
      const bulkUpdateNodespy = jest.spyOn(wbsFacade, 'bulkUpdateNodes');

      const subject = TestBed.inject(WbsTagsService);

      const expectedReactivatedNode = {
        id: defaultWbsNodeCopy.id,
        nodeName: defaultWbsNodeCopy.nodeName,
        treeId: expectedSelectedCategory.id,
        forestId: expectedSelectedCategory.forestId,
        deleted: false,
        isDefaultNodeCopy: defaultWbsNodeCopy.isDefaultNodeCopy,
        orderKey: 1,
      };

      subject.onSaveTag({ name: defaultWbsNodeCopy.nodeName });

      expect(bulkUpdateNodespy).toHaveBeenCalledWith(
        [expectedReactivatedNode],
        expectedSelectedCategory.forestId,
        expectedSelectedCategory.id
      );
    });

    it('should assign the new tag an orderKey at the top of the category when existing tags already have an orderKey (AC3)', () => {
      const expectedSelectedCategory = {
        id: '1',
        name: 'categor1',
        treeName: 'wbsCategory1',
        forestId: 'companyForest1',
        industry: Industry.Electrical,
      };

      const wbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.selectedCategory$ = of(expectedSelectedCategory);
      wbsFacade.defaultNodeCopies$ = of([]);
      wbsFacade.deletedWbsNodes$ = of([]);
      wbsFacade.wbsNodes$ = of([
        <any>{ id: 'a', nodeName: 'aaa', treeId: '1', forestId: 'companyForest1', orderKey: 2 },
        <any>{ id: 'b', nodeName: 'bbb', treeId: '1', forestId: 'companyForest1', orderKey: 4 },
      ]);

      const tagId = '4321';
      Guid.create = jest.fn().mockReturnValue(tagId);

      const subject = TestBed.inject(WbsTagsService);
      const bulkUpdateNodespy = jest.spyOn(wbsFacade, 'bulkUpdateNodes');
      subject.onSaveTag({ name: 'newTag2' });

      const expectedNewTag: WbsNode = {
        id: tagId,
        nodeName: 'newTag2',
        treeId: expectedSelectedCategory.id,
        forestId: expectedSelectedCategory.forestId,
        deleted: false,
        orderKey: 1,
      };
      expect(bulkUpdateNodespy).toHaveBeenCalledWith(
        [expectedNewTag],
        expectedSelectedCategory.forestId,
        expectedSelectedCategory.id
      );
    });

    it('should materialize a whole-number decimal baseline for all existing tags when none has an orderKey yet (A9)', () => {
      const expectedSelectedCategory = {
        id: '1',
        name: 'categor1',
        treeName: 'wbsCategory1',
        forestId: 'companyForest1',
        industry: Industry.Electrical,
      };

      const wbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.selectedCategory$ = of(expectedSelectedCategory);
      wbsFacade.defaultNodeCopies$ = of([]);
      wbsFacade.deletedWbsNodes$ = of([]);
      wbsFacade.wbsNodes$ = of([
        <any>{ id: 'a', nodeName: 'bbb', treeId: '1', forestId: 'companyForest1' },
        <any>{ id: 'b', nodeName: 'aaa', treeId: '1', forestId: 'companyForest1' },
      ]);

      const tagId = '4321';
      Guid.create = jest.fn().mockReturnValue(tagId);

      const subject = TestBed.inject(WbsTagsService);
      const bulkUpdateNodespy = jest.spyOn(wbsFacade, 'bulkUpdateNodes');

      subject.onSaveTag({ name: 'newTag1' });

      const expectedNewTag: WbsNode = {
        id: tagId,
        nodeName: 'newTag1',
        treeId: expectedSelectedCategory.id,
        forestId: expectedSelectedCategory.forestId,
        deleted: false,
        orderKey: 0.5,
      };
      expect(bulkUpdateNodespy).toHaveBeenCalledWith(
        [
          expect.objectContaining({ id: 'b', nodeName: 'aaa', orderKey: 1 }),
          expect.objectContaining({ id: 'a', nodeName: 'bbb', orderKey: 2 }),
          expectedNewTag,
        ],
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
      const bulkUpdateNodespy = jest.spyOn(wbsFacade, 'bulkUpdateNodes');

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
        },
      ]);

      const tagDeletedSuccessSubject = new BehaviorSubject(null);
      wbsFacade.tagDeletedSuccess$ = tagDeletedSuccessSubject.asObservable();
      const tagDeletedFailureSubject = new BehaviorSubject(null);
      wbsFacade.tagDeletedFailure$ = tagDeletedFailureSubject.asObservable();
      wbsFacade.selectedCategory$ = of({
        id: '1',
        name: 'categor1',
        treeName: 'wbsCategory1',
        forestId: 'fr1',
        industry: Industry.Electrical,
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
      const bulkUpdateNodespy = jest.spyOn(wbsFacade, 'bulkUpdateNodes');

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
      const categoryDetails = {
        id: '1',
        name: 'categor1',
        treeName: 'wbsCategory1',
        forestId: 'forestId3',
        industry: Industry.Electrical,
      };
      wbsFacade.selectedCategory$ = of(categoryDetails);
      const subject = TestBed.inject(WbsTagsService);

      const expectedDeletedTag: WbsNode = {
        id: deletedTag.id,
        nodeName: deletedTag.nodeName,
        treeId: deletedTag.treeId,
        forestId: categoryDetails.forestId,
        deleted: false,
        isDefaultNodeCopy: true,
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
      const bulkUpdateNodespy = jest.spyOn(wbsFacade, 'bulkUpdateNodes');
      wbsFacade.wbsNodes$ = of([
        <WbsNode>{
          id: '1',
          nodeName: 'rewbs1',
          treeId: 'tr1',
          forestId: 'forestId3',
          deleted: false,
        },
        <WbsNode>{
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
        industry: Industry.Electrical,
      });

      const subject = TestBed.inject(WbsTagsService);

      const expectedDeletedTag: WbsNode = {
        id: expectedDefaultNodeCopies[0].id,
        nodeName: expectedDefaultNodeCopies[0].nodeName,
        treeId: expectedDefaultNodeCopies[0].treeId,
        forestId: expectedDefaultNodeCopies[0].forestId,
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
  });

  describe('convertToPromise', () => {
    it('should convert an observable to a promise and resolve', async () => {
      const subject = TestBed.inject(WbsTagsService);
      const success$ = of({ data: 'some data' });
      const failure$ = throwError(() => new Error('Failure Error'));

      const promise = subject.convertToPromise(success$, failure$);

      let result = null;
      let error = null;

      try {
        result = await promise;
      } catch (err) {
        error = err;
      }

      expect(result).not.toBeNull();
      expect(result.data).toEqual('some data');
      expect(error).toBeNull();
    });

    it('should convert an observable to a promise and reject', async () => {
      const subject = TestBed.inject(WbsTagsService);
      const success$ = throwError(() => new Error('Failure Error'));
      const failure$ = of({ error: 'some error' });

      const promise = subject.convertToPromise(success$, failure$);

      let result = null;
      let error = null;

      try {
        result = await promise;
      } catch (err) {
        error = err;
      }

      expect(result).toBeNull();
      expect(error).not.toBeNull();
      expect(error.message).toContain('Failure');
    });
  });

  describe('convertToPromiseForRemove', () => {
    it('should convert an observable to a promise and resolve', async () => {
      const subject = TestBed.inject(WbsTagsService);
      const success$ = of({ id: '1', nodeName: 'some node', treeId: 'treeId', forestId: 'forestId' });
      const failure$ = throwError(() => new Error('Failure Error'));

      const promise = subject.convertToPromiseForRemove(success$, failure$);

      let result = null;
      let error = null;

      try {
        result = await promise;
      } catch (err) {
        error = err;
      }

      expect(result).toBeUndefined();
      expect(error).toBeNull();
    });

    it('should convert an observable to a promise and reject', async () => {
      const subject = TestBed.inject(WbsTagsService);
      const success$ = timer(1000).pipe(
        mapTo({ id: '1', nodeName: 'some node', treeId: 'treeId', forestId: 'forestId' })
      );
      const failure$ = throwError(() => new Error('Failure Error'));

      const promise = subject.convertToPromiseForRemove(success$, failure$);

      let result = null;
      let error = null;

      try {
        result = await promise;
      } catch (err) {
        error = err;
      }

      expect(result).toBeNull();
      expect(error).not.toBeNull();
      expect(error.message).toEqual('Failure Error');
    });
  });

  it('should handle tagCreatedSuccess$ emitting a series of falsy values before emitting a truthy value', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });

    testScheduler.run(({ cold, expectObservable }) => {
      const values = { a: null, b: undefined, c: '', d: 'tag1' };
      const source = '   ----a-b-c-d|';
      wbsFacade.tagCreatedSuccess$ = cold(source, values);

      const subject = TestBed.inject(WbsTagsService);

      const expected = '------   ----d|';
      expectObservable(subject.getTagCreatedSuccess()).toBe(expected, { d: 'tag1' });
    });
  });

  it('should handle tagCreatedFailure$ emitting a series of falsy values before emitting an error', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });

    testScheduler.run(({ cold, expectObservable }) => {
      const values = { a: null, b: undefined, c: '', d: 'error' };
      const source = '   ----a-b-c-d|';
      wbsFacade.tagCreatedFailure$ = cold(source, values);

      const subject = TestBed.inject(WbsTagsService);

      const expected = '------   ----d|';
      expectObservable(subject.getTagCreatedFailure()).toBe(expected, { d: 'error' });
    });
  });

  it('should handle tagDeletedSuccess$ emitting a series of falsy values before emitting a truthy value', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });

    testScheduler.run(({ cold, expectObservable }) => {
      const values = { a: null, b: undefined, c: '', d: 'tag1' };
      const source = '   ----a-b-c-d|';
      wbsFacade.tagDeletedSuccess$ = cold(source, values);

      const subject = TestBed.inject(WbsTagsService);

      const expected = '------   ----d|';
      expectObservable(subject.getTagDeletedSuccess()).toBe(expected, { d: 'tag1' });
    });
  });

  it('should handle tagDeletedFailure$ emitting a series of falsy values and then an error', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });

    testScheduler.run(({ cold, expectObservable }) => {
      const values = { a: null, b: undefined, c: '', d: 'error' };
      const source = '   ----a-b-c-d|';
      wbsFacade.tagDeletedFailure$ = cold(source, values);

      const subject = TestBed.inject(WbsTagsService);

      const expected = '------   ----d|';
      expectObservable(subject.getTagDeletedFailure()).toBe(expected, { d: 'error' });
    });
  });
});
