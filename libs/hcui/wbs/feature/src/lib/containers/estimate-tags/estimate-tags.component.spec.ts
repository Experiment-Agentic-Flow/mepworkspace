import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, Component, provideZoneChangeDetection, signal } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { WbsTagsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { CommonModule } from '@angular/common';
import { EstimateTagsGridConfig } from './configuration/estimate-tags-grid-config';
import { EstimateTagsComponent } from './estimate-tags.component';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import CustomStore from 'devextreme/data/custom_store';
import { WbsTagsService } from '../../services/wbs-tags.service';
import DataSource from 'devextreme/data/data_source';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('EstimateTagsComponent', () => {
  @Component({
    selector: 'mep-wbs-tags-grid',
    standalone: true,
  })
  class EstimateTagsGridComponentStub {
    refreshDataSource = jest.fn();
  }

  beforeEach(() => {
    const gridConfigStub = MockService(EstimateTagsGridConfig, {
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
      reorderTag() {},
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
        EstimateTagsComponent,
        EstimateTagsGridComponentStub,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: EstimateTagsGridConfig, useValue: gridConfigStub },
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
      .overrideComponent(EstimateTagsComponent, {
        set: {
          imports: [EstimateTagsGridComponentStub, CommonModule],
          schemas: [CUSTOM_ELEMENTS_SCHEMA],
          providers: [
            { provide: EstimateTagsGridConfig, useValue: gridConfigStub },
            { provide: WbsTagsGridColumnDefinition, useValue: MockService(WbsTagsGridColumnDefinition) },
          ],
        },
      })
      .compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(EstimateTagsComponent);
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
      const estimateTagsGridConfig: EstimateTagsGridConfig = TestBed.inject(EstimateTagsGridConfig);
      estimateTagsGridConfig.getGridOptions = jest.fn().mockReturnValue(<any>{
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

      const fixture = TestBed.createComponent(EstimateTagsComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(estimateTagsGridConfig.getGridOptions).toHaveBeenCalledTimes(1);
      expect(component.gridOptions.columns.length).toEqual(columns.length);
      expect(component.gridOptions.columns).toEqual(columns);
      expect(component.gridOptions.scrolling).toEqual(scrolling);
      expect(component.gridOptions.paging).toEqual(paging);
    });

    it('should set the categoryDetails from wbs state', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const expectedSelectedCategory: {
        id: string;
        name: string;
        treeName: string;
        forestId: string;
        industry: Industry;
      } = {
        id: '1',
        name: 'a1',
        treeName: 't1',
        forestId: 'f1',
        industry: Industry.Electrical,
      };
      wbsFacade.selectedCategory$ = of(expectedSelectedCategory);

      const fixture = TestBed.createComponent(EstimateTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.categoryDetails).toEqual(expectedSelectedCategory);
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
      const estimateTagsGridConfig: EstimateTagsGridConfig = TestBed.inject(EstimateTagsGridConfig);
      estimateTagsGridConfig.getGridOptions = jest.fn().mockReturnValue(<MEPGridOptions>{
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
        { id: '3', name: 'a3', treeId: 't1', forestId: 'f1' },
        { id: '2', name: 'k2', treeId: 't1', forestId: 'f1' },
        { id: '1', name: 'n1', treeId: 't1', forestId: 'f1' },
      ];

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.wbsNodes$ = of([
        { id: '3', nodeName: 'a3', treeId: 't1', forestId: 'f1' },
        { id: '2', nodeName: 'k2', treeId: 't1', forestId: 'f1' },
        { id: '1', nodeName: 'n1', treeId: 't1', forestId: 'f1' },
      ] as WbsNode[]);

      wbsFacade.selectedCategory$ = of({
        id: 't1',
        name: 'categor1',
        treeName: 'wbsCategory1',
        forestId: 'companyForest1',
        industry: Industry.Electrical,
      });

      const fixture = TestBed.createComponent(EstimateTagsComponent);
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

      const fixture = TestBed.createComponent(EstimateTagsComponent);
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

      const fixture = TestBed.createComponent(EstimateTagsComponent);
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

      const fixture = TestBed.createComponent(EstimateTagsComponent);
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

      const fixture = TestBed.createComponent(EstimateTagsComponent);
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

      const fixture = TestBed.createComponent(EstimateTagsComponent);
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

      const fixture = TestBed.createComponent(EstimateTagsComponent);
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
    it('should reflect the TruEst_WbsTagOrdering feature flag status when on', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));

      const fixture = TestBed.createComponent(EstimateTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.reorderEnabled()).toBe(true);
      expect(featureFlagsApi.getFlagStatus).toHaveBeenCalledWith('TruEst_WbsTagOrdering');
    });

    it('should reflect the TruEst_WbsTagOrdering feature flag status when off, disabling reorder mode', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(false));

      const fixture = TestBed.createComponent(EstimateTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.reorderEnabled()).toBe(false);
      expect(featureFlagsApi.getFlagStatus).toHaveBeenCalledWith('TruEst_WbsTagOrdering');
    });
  });

  describe('onRowMoved', () => {
    function setup() {
      const wbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.selectedCategory$ = of({
        id: 't1',
        name: 'category1',
        treeName: 'wbsCategory1',
        forestId: 'f1',
        industry: Industry.Electrical,
      });
      const reorderTagSpy = jest.spyOn(wbsFacade, 'reorderTag');

      const fixture = TestBed.createComponent(EstimateTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      return { component, reorderTagSpy };
    }

    it('should delegate to WbsFacade.reorderTag() with the moved item id, its new neighbors, and this estimate category own forestId/treeId', () => {
      const { component, reorderTagSpy } = setup();

      component.onRowMoved({ itemToMove: { id: 'c' }, lowerBoundKey: 'a', upperBoundKey: 'b' } as any);

      expect(reorderTagSpy).toHaveBeenCalledWith('c', 'a', 'b', 'f1', 't1');
    });

    it('should pass through null boundary keys unchanged', () => {
      const { component, reorderTagSpy } = setup();

      component.onRowMoved({ itemToMove: { id: 'b' }, lowerBoundKey: null, upperBoundKey: 'a' } as any);

      expect(reorderTagSpy).toHaveBeenCalledWith('b', null, 'a', 'f1', 't1');
    });
  });

  describe('tagReorderedSuccess$', () => {
    it('should refresh the grid data source once a reorder is persisted', () => {
      const wbsFacade = TestBed.inject(WbsFacade);
      const tagReorderedSuccessSubject = new BehaviorSubject(null);
      wbsFacade.tagReorderedSuccess$ = tagReorderedSuccessSubject.asObservable();

      const fixture = TestBed.createComponent(EstimateTagsComponent);
      fixture.detectChanges();

      const wbsTagsGrid: EstimateTagsGridComponentStub = (fixture.componentInstance as any).wbsTagsGrid;

      tagReorderedSuccessSubject.next(<any>{ id: 'a' });

      expect(wbsTagsGrid.refreshDataSource).toHaveBeenCalled();
    });
  });

  describe('reorder failure', () => {
    it('should not refresh the grid or otherwise apply the reorder when the save fails, preserving the previously saved order', () => {
      const wbsFacade = TestBed.inject(WbsFacade);
      const tagReorderedFailureSubject = new BehaviorSubject(null);
      wbsFacade.tagReorderedFailure$ = tagReorderedFailureSubject.asObservable();

      const fixture = TestBed.createComponent(EstimateTagsComponent);
      fixture.detectChanges();

      const wbsTagsGrid: EstimateTagsGridComponentStub = (fixture.componentInstance as any).wbsTagsGrid;

      tagReorderedFailureSubject.next(<any>{ id: 'a' });

      expect(wbsTagsGrid.refreshDataSource).not.toHaveBeenCalled();
    });
  });
});
