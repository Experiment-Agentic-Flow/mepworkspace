import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { CompanyTagsComponent } from './company-tags.component';
import { CompanyTagsGridConfig } from './configuration/company-tags-grid-config';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, Component, provideZoneChangeDetection, signal } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { WbsTagsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import CustomStore from 'devextreme/data/custom_store';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { CommonModule } from '@angular/common';
import { WbsTagsService } from '../../services/wbs-tags.service';
import DataSource from 'devextreme/data/data_source';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('CompanyTagsComponent', () => {
  @Component({
    selector: 'mep-wbs-tags-grid',
    standalone: true,
  })
  class CompanyTagsGridComponentStub {
    refreshDataSource = jest.fn();
  }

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
      selectedCategory$: EMPTY,
      tagCreatedSuccess$: of(false),
      tagCreatedFailure$: of(false),
      tagDeletedSuccess$: of(false),
      tagDeletedFailure$: of(false),
      tagReorderedSuccess$: of(false),
      bulkUpdateNodes() {},
    };

    const translocoServiceStub: TranslocoService = <any>{
      translate() {},
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    const toastService: MepToastService = <any>{
      success() {},
    };

    const wbsTagsServiceStub: WbsTagsService = <any>{
      onSaveTag() {},
      onDeleteTag() {},
      convertToPromise() {},
      convertToPromiseForRemove() {},
      getTagDeletedSuccess() {},
      getTagDeletedFailure() {},
      getTagCreatedSuccess() {},
      getTagCreatedFailure() {},
    };

    const featureFlagsApiStub: Partial<FeatureFlagsApi> = {
      getFlagStatus: jest.fn().mockReturnValue(signal(false)),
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
        { provide: WbsTagsService, useFactory: () => wbsTagsServiceStub },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiStub },
        provideZoneChangeDetection(),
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
      const paging = {
        enabled: true,
        pageSize: 100,
      };
      const scrolling = <any>{
        mode: 'virtual',
        showScrollbar: 'onHover',
        rowRenderingMode: 'virtual',
      };
      const companyTagsGridConfig: CompanyTagsGridConfig = TestBed.inject(CompanyTagsGridConfig);
      companyTagsGridConfig.getGridOptions = jest.fn().mockReturnValue(<any>{
        columns: columns,
        editing: {
          mode: 'cell',
        },
        toolbarOptions: {
          visible: true,
          items: [],
        },
        dataSource: <any>{},
        scrolling: scrolling,
        paging: paging,
      });

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.wbsNodes$ = of([<any>{ id: '1', name: 'n1' }]);

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(companyTagsGridConfig.getGridOptions).toHaveBeenCalledTimes(1);
      expect(component.gridOptions.columns.length).toEqual(columns.length);
      expect(component.gridOptions.columns).toEqual(columns);
      expect(component.gridOptions.scrolling).toEqual(scrolling);
      expect(component.gridOptions.paging).toEqual(paging);
    });

    it('should load the store with tags list from wbsNodes$', async () => {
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
      companyTagsGridConfig.getGridOptions = jest.fn().mockReturnValue(<MEPGridOptions>{
        columns: columns,
        editing: {
          mode: 'cell',
        },
        toolbarOptions: {
          visible: true,
          items: [],
        },
        dataSource: {},
      });

      const expectedTagList: { id: string; name: string; forestId: string; treeId: string }[] = [
        { id: '3', name: 'a3', treeId: 't3', forestId: 'f1' },
        { id: '2', name: 'k2', treeId: 't2', forestId: 'f1' },
        { id: '1', name: 'n1', treeId: 't1', forestId: 'f1' },
      ];

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.wbsNodes$ = of([
        { id: '3', nodeName: 'a3', treeId: 't3', forestId: 'f1' },
        { id: '2', nodeName: 'k2', treeId: 't2', forestId: 'f1' },
        { id: '1', nodeName: 'n1', treeId: 't1', forestId: 'f1' },
      ] as WbsNode[]);

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      let items: any;

      await (component.gridOptions.dataSource as DataSource).load().then((res) => {
        items = res;
      });

      expect(items.data).toEqual(expectedTagList);
      expect(items.totalCount).toEqual(expectedTagList.length);
    });
  });

  describe('custom store insert', () => {
    it('should call onSaveTag from WbsTagsService', () => {
      const wbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.selectedCategory$ = of({
        id: '1',
        name: 'categor1',
        treeName: 'wbsCategory1',
        forestId: 'companyForest1',
        industry: Industry.Electrical,
      });

      const wbsTagsService = TestBed.inject(WbsTagsService);
      const spyOnSaveTag = jest.spyOn(wbsTagsService, 'onSaveTag');
      const spyOnConvertToPromise = jest.spyOn(wbsTagsService, 'convertToPromise');

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const newTag = { id: undefined, name: 't1' };
      (component.gridOptions.dataSource as CustomStore).insert(newTag);

      expect(spyOnSaveTag).toHaveBeenCalledTimes(1);
      expect(spyOnSaveTag).toHaveBeenCalledWith(newTag);
      expect(spyOnConvertToPromise).toHaveBeenCalled();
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
        industry: Industry.Electrical,
      });

      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'success');

      const wbsTagsService = TestBed.inject(WbsTagsService);
      jest.spyOn(wbsTagsService, 'convertToPromise');

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const result = (component.gridOptions.dataSource as CustomStore).insert({
        id: undefined,
        name: expectedNewTag.nodeName,
      });
      tick(100);

      tagCreatedSuccessSubject.next(expectedNewTag);
      tick();

      expect((result as any).state()).toEqual('resolved');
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
        industry: Industry.Electrical,
      });

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const wbsTagsService = TestBed.inject(WbsTagsService);
      jest.spyOn(wbsTagsService, 'convertToPromise').mockReturnValue(Promise.reject(new Error('Failure')));

      const result = (component.gridOptions.dataSource as CustomStore).insert({
        id: undefined,
        name: expectedNewTag.nodeName,
      });
      tick(100);

      tagCreatedFailureSubject.next(expectedNewTag);
      tick();

      let expected;
      result.catch((res) => (expected = res));

      expect((result as any).state()).toEqual('rejected');
      expect(expected).toEqual(new Error('Failure'));
    }));
  });

  describe('custom store remove', () => {
    it('should call onDeleteTag from WbsTagsService', () => {
      const wbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.selectedCategory$ = new BehaviorSubject({
        id: '1',
        name: 'category1',
        treeName: 'wbsCategory1',
        forestId: 'companyForest1',
        industry: Industry.Electrical,
      });
      const wbsTagsService = TestBed.inject(WbsTagsService);

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      const spyOnDeleteTag = jest.spyOn(wbsTagsService, 'onDeleteTag');
      const spyOnConvertToPromiseForRemove = jest.spyOn(wbsTagsService, 'convertToPromiseForRemove');

      const tagId = 'id';
      (component.gridOptions.dataSource as CustomStore).remove(tagId);

      expect(spyOnDeleteTag).toHaveBeenCalledTimes(1);
      expect(spyOnDeleteTag).toHaveBeenCalledWith(tagId);
      expect(spyOnConvertToPromiseForRemove).toHaveBeenCalled();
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

      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'success');

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      (component.gridOptions.dataSource as CustomStore).remove(deletedTag.id);

      tick(100);

      tagDeletedSuccessSubject.next(deletedTag);
      tick();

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

      const wbsTagsService = TestBed.inject(WbsTagsService);

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      jest.spyOn(wbsTagsService, 'convertToPromiseForRemove').mockReturnValue(Promise.reject(new Error('Failure')));

      const result = (component.gridOptions.dataSource as CustomStore).remove(deletedTag.id);

      tick(100);

      tagDeletedFailureSubject.next(deletedTag);
      tick();

      let expected;
      result.catch((res) => (expected = res));

      expect(expected).toEqual(new Error('Failure'));
    }));
  });

  describe('reorderEnabled', () => {
    it('should reflect the TruEst_WbsTagOrdering feature flag status', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.reorderEnabled()).toBe(true);
      expect(featureFlagsApi.getFlagStatus).toHaveBeenCalledWith('TruEst_WbsTagOrdering');
    });
  });

  describe('onRowMoved', () => {
    function setup(existingNodes: WbsNode[]) {
      const wbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.wbsNodes$ = of(existingNodes);
      wbsFacade.selectedCategory$ = of({
        id: 't1',
        name: 'category1',
        treeName: 'wbsCategory1',
        forestId: 'f1',
        industry: Industry.Electrical,
      });
      const bulkUpdateNodesSpy = jest.spyOn(wbsFacade, 'bulkUpdateNodes');

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      return { component, bulkUpdateNodesSpy };
    }

    it('should compute the midpoint orderKey when moved between two neighbors', () => {
      const { component, bulkUpdateNodesSpy } = setup([
        <any>{ id: 'a', nodeName: 'a', treeId: 't1', forestId: 'f1', orderKey: 1 },
        <any>{ id: 'b', nodeName: 'b', treeId: 't1', forestId: 'f1', orderKey: 2 },
        <any>{ id: 'c', nodeName: 'c', treeId: 't1', forestId: 'f1', orderKey: 3 },
      ]);

      component.onRowMoved({ itemToMove: { id: 'c' }, lowerBoundKey: 'a', upperBoundKey: 'b' } as any);

      expect(bulkUpdateNodesSpy).toHaveBeenCalledWith(
        [expect.objectContaining({ id: 'c', orderKey: 1.5 })],
        'f1',
        't1',
        true
      );
    });

    it('should compute the top-boundary orderKey when moved to the top of the list', () => {
      const { component, bulkUpdateNodesSpy } = setup([
        <any>{ id: 'a', nodeName: 'a', treeId: 't1', forestId: 'f1', orderKey: 2 },
        <any>{ id: 'b', nodeName: 'b', treeId: 't1', forestId: 'f1', orderKey: 4 },
      ]);

      component.onRowMoved({ itemToMove: { id: 'b' }, lowerBoundKey: null, upperBoundKey: 'a' } as any);

      expect(bulkUpdateNodesSpy).toHaveBeenCalledWith(
        [expect.objectContaining({ id: 'b', orderKey: 1 })],
        'f1',
        't1',
        true
      );
    });

    it('should compute the bottom-boundary orderKey when moved to the bottom of the list', () => {
      const { component, bulkUpdateNodesSpy } = setup([
        <any>{ id: 'a', nodeName: 'a', treeId: 't1', forestId: 'f1', orderKey: 2 },
        <any>{ id: 'b', nodeName: 'b', treeId: 't1', forestId: 'f1', orderKey: 4 },
      ]);

      component.onRowMoved({ itemToMove: { id: 'a' }, lowerBoundKey: 'b', upperBoundKey: null } as any);

      expect(bulkUpdateNodesSpy).toHaveBeenCalledWith(
        [expect.objectContaining({ id: 'a', orderKey: 5 })],
        'f1',
        't1',
        true
      );
    });

    it('should materialize a whole-number baseline for every tag when the category has never been reordered', () => {
      const { component, bulkUpdateNodesSpy } = setup([
        <any>{ id: 'a', nodeName: 'bbb', treeId: 't1', forestId: 'f1' },
        <any>{ id: 'b', nodeName: 'aaa', treeId: 't1', forestId: 'f1' },
      ]);

      component.onRowMoved({ itemToMove: { id: 'a' }, lowerBoundKey: 'b', upperBoundKey: null } as any);

      expect(bulkUpdateNodesSpy).toHaveBeenCalledWith(
        [expect.objectContaining({ id: 'b', orderKey: 1 }), expect.objectContaining({ id: 'a', orderKey: 2 })],
        'f1',
        't1',
        true
      );
    });

    it('should do nothing when the moved item cannot be found', () => {
      const { component, bulkUpdateNodesSpy } = setup([
        <any>{ id: 'a', nodeName: 'a', treeId: 't1', forestId: 'f1', orderKey: 1 },
      ]);

      component.onRowMoved({ itemToMove: { id: 'unknown' }, lowerBoundKey: null, upperBoundKey: null } as any);

      expect(bulkUpdateNodesSpy).not.toHaveBeenCalled();
    });

    it('should default to orderKey 1 when the category has no other tags', () => {
      const { component, bulkUpdateNodesSpy } = setup([<any>{ id: 'a', nodeName: 'a', treeId: 't1', forestId: 'f1' }]);

      component.onRowMoved({ itemToMove: { id: 'a' }, lowerBoundKey: null, upperBoundKey: null } as any);

      expect(bulkUpdateNodesSpy).toHaveBeenCalledWith([expect.objectContaining({ id: 'a', orderKey: 1 })], 'f1', 't1', true);
    });
  });

  describe('tagReorderedSuccess$', () => {
    it('should refresh the grid data source once a reorder is persisted', () => {
      const wbsFacade = TestBed.inject(WbsFacade);
      const tagReorderedSuccessSubject = new BehaviorSubject(null);
      wbsFacade.tagReorderedSuccess$ = tagReorderedSuccessSubject.asObservable();

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      fixture.detectChanges();

      const wbsTagsGrid: CompanyTagsGridComponentStub = (fixture.componentInstance as any).wbsTagsGrid;

      tagReorderedSuccessSubject.next(<any>{ id: 'a' });

      expect(wbsTagsGrid.refreshDataSource).toHaveBeenCalled();
    });
  });
});
