import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { CompanyTagsComponent } from './company-tags.component';
import { CompanyTagsGridConfig } from './configuration/company-tags-grid-config';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { WbsTagsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Guid } from 'guid-typescript';
import CustomStore from 'devextreme/data/custom_store';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { CommonModule } from '@angular/common';

describe('CompanyTagsComponent', () => {
  @Component({
    selector: 'mep-wbs-tags-grid',
    standalone: true,
  })
  class CompanyTagsGridComponentStub { }

  beforeEach(() => {
    const gridConfigStub = MockService(CompanyTagsGridConfig, {
      getGridOptions: () =>
        (<any>{
          columns: [],
          editing: {
            mode: 'cell',
          },
          dataSource: <any>{},
        }) as MEPGridOptions,
    });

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

    const translocoServiceStub: TranslocoService = <any>{
      translate() { },
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    const toastService: MepToastService = <any>{
      success() { },
    };

    TestBed.configureTestingModule({
      imports: [
        CompanyTagsComponent,
        CompanyTagsGridComponentStub,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: CompanyTagsGridConfig, useValue: gridConfigStub },
        { provide: WbsTagsGridColumnDefinition, useValue: MockService(WbsTagsGridColumnDefinition) },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        {
          provide: TranslocoService,
          useValue: {
            translate: () => {
              return '';
            },
            selectTranslate: () => {
              return new BehaviorSubject('abc');
            },
          },
        },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: 'wbs',
          },
          multi: true,
        },
        { provide: MepToastService, useFactory: () => toastService },
      ],
    })
      .overrideComponent(CompanyTagsComponent, {
        set: {
          imports: [CompanyTagsGridComponentStub, CommonModule],
          schemas: [CUSTOM_ELEMENTS_SCHEMA],
          providers: [
            { provide: CompanyTagsGridConfig, useValue: gridConfigStub },
            { provide: WbsTagsGridColumnDefinition, useValue: MockService(WbsTagsGridColumnDefinition) },
          ],
        },
      })
      .compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(CompanyTagsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should set the grid options', () => {
      const columns = [
        {
          dataField: 'name_test',
          caption: 'caption',
          cssClass: 'read-only-cell',
          allowSorting: false,
          allowSearch: false,
          allowFiltering: false,
        },
      ];
      const companyTagsGridConfig: CompanyTagsGridConfig = TestBed.inject(CompanyTagsGridConfig);
      companyTagsGridConfig.getGridOptions = jasmine.createSpy('getGridOptions').and.returnValue(<any>{
        columns: columns,
        editing: {
          mode: 'cell',
        },
        toolbarOptions: {
          visible: true,
          items: [],
        },
        dataSource: <any>{},
      });

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.wbsNodes$ = of([<any>{ id: '1', name: 'n1' }]);

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(companyTagsGridConfig.getGridOptions).toHaveBeenCalledTimes(1);
      expect(component.gridOptions.columns.length).toEqual(columns.length);
      expect(component.gridOptions.columns).toEqual(columns);
    });

    it('should set the defaultNodeCopies from wbs state', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const expectedDefaultNodeCopies = [
        <WbsNode>{ id: '1', nodeName: 'a1', treeId: 't1', forestId: 'f1' },
        <WbsNode>{ id: '2', nodeName: 'a2', treeId: 't2', forestId: 'f1' },
        <WbsNode>{ id: '3', nodeName: 'a3', treeId: 't3', forestId: 'f1' },
      ];
      wbsFacade.defaultNodeCopies$ = of(expectedDefaultNodeCopies);

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.defaultTagsCopies).toEqual(expectedDefaultNodeCopies);
    });

    it('should set the deletedWbsNodes from wbs state', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const expectedDeletedNodes = [<WbsNode>{ id: '1', nodeName: 'a1', treeId: 't1', forestId: 'f1' }];
      wbsFacade.deletedWbsNodes$ = of(expectedDeletedNodes);

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.deletedWbsNodes).toEqual(expectedDeletedNodes);
    });

    it('should set the categoryDetails from wbs state', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const expectedSelectedCategory: {
        id: string;
        name: string;
        treeName: string;
        forestId: string;
        industry: DiscriminatorIndustry;
      } = {
        id: '1',
        name: 'a1',
        treeName: 't1',
        forestId: 'f1',
        industry: DiscriminatorIndustry.Electrical,
      };
      wbsFacade.selectedCategory$ = of(expectedSelectedCategory);

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.categoryDetails).toEqual(expectedSelectedCategory);
    });

    it('should load the store with the sorted tags list from wbsNodes$', () => {
      const columns = [
        {
          dataField: 'name_test',
          caption: 'caption',
          cssClass: 'read-only-cell',
          allowSorting: false,
          allowSearch: false,
          allowFiltering: false,
        },
      ];
      const companyTagsGridConfig: CompanyTagsGridConfig = TestBed.inject(CompanyTagsGridConfig);
      companyTagsGridConfig.getGridOptions = jasmine.createSpy('getGridOptions').and.returnValue(<any>{
        columns: columns,
        editing: {
          mode: 'cell',
        },
        toolbarOptions: {
          visible: true,
          items: [],
        },
        dataSource: <any>{},
      });

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.wbsNodes$ = of([
        <WbsNode>{ id: '1', nodeName: 'n1', treeId: 't1', forestId: 'f1' },
        <WbsNode>{ id: '2', nodeName: 'k2', treeId: 't2', forestId: 'f1' },
        <WbsNode>{ id: '3', nodeName: 'a3', treeId: 't3', forestId: 'f1' },
      ]);

      const expectedTagList: { id: string; name: string; forestId: string; treeId: string }[] = [
        { id: '3', name: 'a3', treeId: 't3', forestId: 'f1' },
        { id: '2', name: 'k2', treeId: 't2', forestId: 'f1' },
        { id: '1', name: 'n1', treeId: 't1', forestId: 'f1' },
      ];
      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const result = (component.gridOptions.dataSource as CustomStore).load({});
      let items: any;
      result.then((res) => {
        items = res;
        expect(items.data).toEqual(expectedTagList);
        expect(items.totalCount).toEqual(expectedTagList.length);
      });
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

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const tagName = 'newTag1';
      component.onSaveTag({ name: tagName });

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

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const expectedReactivatedNode = {
        id: deletedWbsNode.id,
        nodeName: deletedWbsNode.nodeName,
        treeId: expectedSelectedCategory.id,
        forestId: expectedSelectedCategory.forestId,
        deleted: false,
        isDefaultNodeCopy: false,
      };

      component.onSaveTag({ name: deletedWbsNode.nodeName });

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

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const expectedReactivatedNode = {
        id: defaultWbsNodeCopy.id,
        nodeName: defaultWbsNodeCopy.nodeName,
        treeId: expectedSelectedCategory.id,
        forestId: expectedSelectedCategory.forestId,
        deleted: false,
        isDefaultNodeCopy: defaultWbsNodeCopy.isDefaultNodeCopy,
      };

      component.onSaveTag({ name: defaultWbsNodeCopy.nodeName });

      expect(bulkUpdateNodespy).toHaveBeenCalledWith(
        [expectedReactivatedNode],
        expectedSelectedCategory.forestId,
        expectedSelectedCategory.id
      );
    });
  });

  describe('custom store insert', () => {
    it('should call onSaveTag', () => {
      const wbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.selectedCategory$ = of({
        id: '1',
        name: 'categor1',
        treeName: 'wbsCategory1',
        forestId: 'companyForest1',
        industry: DiscriminatorIndustry.Electrical,
      });

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const spyOnSaveTag = spyOn(component, 'onSaveTag');

      const newTag = { id: undefined, name: 't1' };
      (component.gridOptions.dataSource as CustomStore).insert(newTag);

      expect(spyOnSaveTag).toHaveBeenCalledOnceWith(newTag);
    });

    it('should provide a success response when a new tag has been created', fakeAsync(() => {
      const expectedNewTag: WbsNode = {
        id: '12',
        nodeName: 'rewbs1',
        treeId: 'tr1',
        forestId: 'fr1',
        deleted: false,
      };
      const wbsFacade = TestBed.inject(WbsFacade);
      const tagCreatedSuccessSubject = new BehaviorSubject(null);
      wbsFacade.tagCreatedSuccess$ = tagCreatedSuccessSubject.asObservable();
      const tagCreatedFailureSubject = new BehaviorSubject(null);
      wbsFacade.tagCreatedFailure$ = tagCreatedFailureSubject.asObservable();
      wbsFacade.selectedCategory$ = of({
        id: '1',
        name: 'categor1',
        treeName: 'wbsCategory1',
        forestId: 'companyForest1',
        industry: DiscriminatorIndustry.Electrical,
      });

      const toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'success');

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const result = (component.gridOptions.dataSource as CustomStore).insert({
        id: undefined,
        name: expectedNewTag.nodeName,
      });
      tick(100);

      // Nothing created, promise stil pending
      expect((result as any).state()).toEqual('pending');

      tagCreatedSuccessSubject.next(expectedNewTag);
      tick();

      let expected;
      result.then((res) => (expected = res));

      // Tag created, promise should resolve
      expect(expected).toEqual(expectedNewTag);
      expect(toastService.success).toHaveBeenCalled();
    }));

    it('should provide a failure response when the creation of the tag is failing', fakeAsync(() => {
      const expectedNewTag: WbsNode = {
        id: '12',
        nodeName: 'rewbs1',
        treeId: 'tr1',
        forestId: 'fr1',
        deleted: false,
      };
      const wbsFacade = TestBed.inject(WbsFacade);
      const tagCreatedSuccessSubject = new BehaviorSubject(null);
      wbsFacade.tagCreatedSuccess$ = tagCreatedSuccessSubject.asObservable();
      const tagCreatedFailureSubject = new BehaviorSubject(null);
      wbsFacade.tagCreatedFailure$ = tagCreatedFailureSubject.asObservable();
      wbsFacade.selectedCategory$ = of({
        id: '1',
        name: 'categor1',
        treeName: 'wbsCategory1',
        forestId: 'companyForest1',
        industry: DiscriminatorIndustry.Electrical,
      });

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const result = (component.gridOptions.dataSource as CustomStore).insert({
        id: undefined,
        name: expectedNewTag.nodeName,
      });
      tick(100);

      // Nothing created, promise stil pending
      expect((result as any).state()).toEqual('pending');

      tagCreatedFailureSubject.next(expectedNewTag);
      tick();

      let expected;
      result.catch((res) => (expected = res));

      // Tag created, promise should resolve
      expect(expected).toEqual(new Error('Failure'));
    }));
  });

  describe('custom store remove', () => {
    it('should call onDeleteTag', () => {
      const wbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.selectedCategory$ = new BehaviorSubject({
        id: '1',
        name: 'category1',
        treeName: 'wbsCategory1',
        forestId: 'companyForest1',
        industry: DiscriminatorIndustry.Electrical,
      });

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      const spyOnDeleteTag = spyOn(component, 'onDeleteTag');

      const tagId = 'id';
      (component.gridOptions.dataSource as CustomStore).remove(tagId);

      expect(spyOnDeleteTag).toHaveBeenCalledOnceWith(tagId);
    });

    it('should provide a success response when a company tag has been deleted', fakeAsync(() => {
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

      const expectedDeletedTag: WbsNode = {
        id: deletedTag.id,
        nodeName: deletedTag.nodeName,
        treeId: deletedTag.treeId,
        forestId: deletedTag.forestId,
        deleted: true,
      };

      const toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'success');

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      (component.gridOptions.dataSource as CustomStore).remove(deletedTag.id);

      tick(100);

      tagDeletedSuccessSubject.next(deletedTag);
      tick();

      expect(bulkUpdateNodespy).toHaveBeenCalledWith(
        [expectedDeletedTag],
        expectedDeletedTag.forestId,
        expectedDeletedTag.treeId
      );
      expect(toastService.success).toHaveBeenCalled();
    }));

    it('should delete the tag and provide a success response when a tag has been deleted', fakeAsync(() => {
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

      const expectedDeletedTag: WbsNode = {
        id: deletedTag.id,
        nodeName: deletedTag.nodeName,
        treeId: deletedTag.treeId,
        forestId: categoryDetails.forestId,
        deleted: false,
        isDefaultNodeCopy: true
      };

      const toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'success');

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      (component.gridOptions.dataSource as CustomStore).remove(deletedTag.id);

      tick(100);

      tagDeletedSuccessSubject.next(deletedTag);
      tick();

      expect(bulkUpdateNodespy).toHaveBeenCalledWith(
        [expectedDeletedTag],
        expectedDeletedTag.forestId,
        expectedDeletedTag.treeId
      );
      expect(toastService.success).toHaveBeenCalled();
    }));

    it('should provide a success response when a default tag has been deleted', fakeAsync(() => {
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

      const expectedDeletedTag: WbsNode = {
        id: expectedDefaultNodeCopies[0].id,
        nodeName: expectedDefaultNodeCopies[0].nodeName,
        treeId: expectedDefaultNodeCopies[0].treeId,
        forestId: expectedDefaultNodeCopies[0].forestId,
        deleted: true
      };

      const toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'success');

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      (component.gridOptions.dataSource as CustomStore).remove(deletedTag.id);

      tick(100);

      tagDeletedSuccessSubject.next(deletedTag);
      tick();

      expect(bulkUpdateNodespy).toHaveBeenCalledWith(
        [expectedDeletedTag],
        expectedDeletedTag.forestId,
        expectedDeletedTag.treeId
      );
      expect(toastService.success).toHaveBeenCalled();
    }));

    it('should provide a failure response when the delete of the tag failed', fakeAsync(() => {
      const deletedTag: WbsNode = {
        id: '1',
        nodeName: 'rewbs1',
        treeId: 'tr1',
        forestId: 'fr3',
        deleted: false,
      };

      const wbsFacade = TestBed.inject(WbsFacade);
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
          forestId: 'fr2',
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

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      const result = (component.gridOptions.dataSource as CustomStore).remove(deletedTag.id);

      tick(100);

      tagDeletedFailureSubject.next(deletedTag);
      tick();

      let expected;
      result.catch((res) => (expected = res));

      expect(expected).toEqual(new Error('Failure'));
    }));
  });
});
