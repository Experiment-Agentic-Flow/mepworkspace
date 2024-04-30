import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { WbsTagsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { CommonModule } from '@angular/common';
import { EstimateTagsGridConfig } from './configuration/estimate-tags-grid-config';
import { EstimateTagsComponent } from './estimate-tags.component';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import CustomStore from 'devextreme/data/custom_store';
import { WbsTagsService } from '../../services/wbs-tags.service';
import { TestScheduler } from 'rxjs/testing';

describe('EstimateTagsComponent', () => {
  @Component({
    selector: 'mep-wbs-tags-grid',
    standalone: true,
  })
  class EstimateTagsGridComponentStub {}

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

  it('should handle tagCreatedSuccess$ emitting a series of falsy values before emitting a truthy value', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });

    testScheduler.run(({ cold, expectObservable }) => {
      const values = { a: null, b: undefined, c: '', d: 'tag1' };
      const source = '   ----a-b-c-d|';
      wbsFacade.tagCreatedSuccess$ = cold(source, values);

      const fixture = TestBed.createComponent(EstimateTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const expected = '------   ----d|';
      expectObservable(component.getTagCreatedSuccess()).toBe(expected, { d: 'tag1' });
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

      const fixture = TestBed.createComponent(EstimateTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const expected = '------   ----d|';
      expectObservable(component.getTagCreatedFailure()).toBe(expected, { d: 'error' });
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

      const fixture = TestBed.createComponent(EstimateTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const expected = '------   ----d|';
      expectObservable(component.getTagDeletedSuccess()).toBe(expected, { d: 'tag1' });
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

      const fixture = TestBed.createComponent(EstimateTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const expected = '------   ----d|';
      expectObservable(component.getTagDeletedFailure()).toBe(expected, { d: 'error' });
    });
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
      const estimateTagsGridConfig: EstimateTagsGridConfig = TestBed.inject(EstimateTagsGridConfig);
      estimateTagsGridConfig.getGridOptions = jasmine.createSpy('getGridOptions').and.returnValue(<any>{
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

      const fixture = TestBed.createComponent(EstimateTagsComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(estimateTagsGridConfig.getGridOptions).toHaveBeenCalledTimes(1);
      expect(component.gridOptions.columns.length).toEqual(columns.length);
      expect(component.gridOptions.columns).toEqual(columns);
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

      const fixture = TestBed.createComponent(EstimateTagsComponent);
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
      const estimateTagsGridConfig: EstimateTagsGridConfig = TestBed.inject(EstimateTagsGridConfig);
      estimateTagsGridConfig.getGridOptions = jasmine.createSpy('getGridOptions').and.returnValue(<any>{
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

      wbsFacade.selectedCategory$ = of({
        id: 't1',
        name: 'categor1',
        treeName: 'wbsCategory1',
        forestId: 'companyForest1',
        industry: DiscriminatorIndustry.Electrical,
      });

      const expectedTagList: { id: string; name: string; forestId: string; treeId: string }[] = [
        { id: '3', name: 'a3', treeId: 't3', forestId: 'f1' },
        { id: '2', name: 'k2', treeId: 't2', forestId: 'f1' },
        { id: '1', name: 'n1', treeId: 't1', forestId: 'f1' },
      ];
      const fixture = TestBed.createComponent(EstimateTagsComponent);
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

  describe('custom store insert', () => {
    it('should call onSaveTag from WbsTagsService', () => {
      const wbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.selectedCategory$ = of({
        id: '1',
        name: 'categor1',
        treeName: 'wbsCategory1',
        forestId: 'companyForest1',
        industry: DiscriminatorIndustry.Electrical,
      });

      const wbsTagsService = TestBed.inject(WbsTagsService);
      const spyOnSaveTag = spyOn(wbsTagsService, 'onSaveTag');
      const spyOnConvertToPromise = spyOn(wbsTagsService, 'convertToPromise');

      const fixture = TestBed.createComponent(EstimateTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const newTag = { id: undefined, name: 't1' };
      (component.gridOptions.dataSource as CustomStore).insert(newTag);

      expect(spyOnSaveTag).toHaveBeenCalledOnceWith(newTag);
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
        industry: DiscriminatorIndustry.Electrical,
      });

      const toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'success');

      const wbsTagsService = TestBed.inject(WbsTagsService);
      spyOn(wbsTagsService, 'convertToPromise').and.callThrough();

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
        industry: DiscriminatorIndustry.Electrical,
      });

      const fixture = TestBed.createComponent(EstimateTagsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const wbsTagsService = TestBed.inject(WbsTagsService);
      spyOn(wbsTagsService, 'convertToPromise').and.returnValue(Promise.reject(new Error('Failure')));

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
        industry: DiscriminatorIndustry.Electrical,
      });
      const wbsTagsService = TestBed.inject(WbsTagsService);

      const fixture = TestBed.createComponent(EstimateTagsComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      const spyOnDeleteTag = spyOn(wbsTagsService, 'onDeleteTag');
      const spyOnConvertToPromiseForRemove = spyOn(wbsTagsService, 'convertToPromiseForRemove');

      const tagId = 'id';
      (component.gridOptions.dataSource as CustomStore).remove(tagId);

      expect(spyOnDeleteTag).toHaveBeenCalledOnceWith(tagId);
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
        industry: DiscriminatorIndustry.Electrical,
      });

      const toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'success');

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
        industry: DiscriminatorIndustry.Electrical,
      });

      const wbsTagsService = TestBed.inject(WbsTagsService);

      const fixture = TestBed.createComponent(EstimateTagsComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      spyOn(wbsTagsService, 'convertToPromiseForRemove').and.returnValue(Promise.reject(new Error('Failure')));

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
