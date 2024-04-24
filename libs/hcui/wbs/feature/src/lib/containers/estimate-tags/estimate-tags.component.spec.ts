import { TestBed } from '@angular/core/testing';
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

describe('EstimateTagsComponent', () => {
  @Component({
    selector: 'mep-wbs-tags-grid',
    standalone: true,
  })
  class EstimateTagsGridComponentStub { }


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
      selectedCategory$: EMPTY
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

    it('should sort wbs list by name', () => {
      const component = TestBed.createComponent(EstimateTagsComponent).componentInstance;

      const list: { id: string; name: string; forestId: string; treeId: string }[] = [
        { id: '1', name: 'n1', treeId: 't1', forestId: 'f1' },
        { id: '2', name: 'k2', treeId: 't2', forestId: 'f1' },
        { id: '3', name: 'a3', treeId: 't3', forestId: 'f1' },
      ];

      const sortedList: { id: string; name: string; forestId: string; treeId: string }[] = [
        { id: '3', name: 'a3', treeId: 't3', forestId: 'f1' },
        { id: '2', name: 'k2', treeId: 't2', forestId: 'f1' },
        { id: '1', name: 'n1', treeId: 't1', forestId: 'f1' },
      ];

      (component.gridOptions.dataSource as CustomStore).load({});

      component.sortTagsByName(list);

      expect(list).toEqual(sortedList);
    });
  });
});
