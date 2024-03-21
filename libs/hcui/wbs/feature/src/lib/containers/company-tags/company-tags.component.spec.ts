import { TestBed } from '@angular/core/testing';
import { CompanyTagsComponent } from './company-tags.component';
import { WbsTagsGridConfig } from './configuration/wbs-tags-grid-config';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { WbsTagsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { EMPTY, of } from 'rxjs';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import DataSource from 'devextreme/data/data_source';
import { LoadResult } from 'devextreme/common/data/custom-store';

describe('CompanyTagsComponent', () => {
  @Component({
    selector: 'mep-wbs-tags-grid',
    standalone: true,
  })
  class WbsTagsGridComponentStub { }

  beforeEach(() => {
    const gridConfigStub = MockService(WbsTagsGridConfig, {
      getGridOptions: () =>
        (<any>{
          columns: [],
          editing: {
            mode: 'cell',
          },
          toolbarOptions: {
            visible: true,
            items: [],
          },
          dataSource: <any>{},
        }) as MEPGridOptions,
    });

    const wbsFacadeStub: WbsFacade = <any>{
      tagsForCategory$: EMPTY,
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

    TestBed.configureTestingModule({
      imports: [
        CompanyTagsComponent,
        WbsTagsGridComponentStub,
        TranslocoTestingModule.forRoot({
        langs: { en: {} },
        translocoConfig: {
          availableLangs: ['en'],
          defaultLang: 'en',
        },
      }),],
      providers: [
        { provide: WbsTagsGridConfig, useValue: gridConfigStub },
        { provide: WbsTagsGridColumnDefinition, useValue: MockService(WbsTagsGridColumnDefinition) },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
      ],
    })
      .overrideComponent(CompanyTagsComponent, {
        set: {
          imports: [WbsTagsGridComponentStub],
          schemas: [CUSTOM_ELEMENTS_SCHEMA],
          providers: [
            { provide: WbsTagsGridConfig, useValue: gridConfigStub },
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
    it('should set toolbarItems', () => {
      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.items[0]).toEqual(
        jasmine.objectContaining({
          id: 'deleteEstimate',
          location: 'after',
          showPopupOnClick: false,
          template: 'deleteAction',
        })
      );
    });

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
      const wbsCategoryGridConfig: WbsTagsGridConfig = TestBed.inject(WbsTagsGridConfig);
      wbsCategoryGridConfig.getGridOptions = jasmine.createSpy('getGridOptions').and.returnValue(<any>{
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
      wbsFacade.tagsForCategory$ = of([<any>{ id: '1', name: 'n1' }]);

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(wbsCategoryGridConfig.getGridOptions).toHaveBeenCalledTimes(1);
      expect(component.gridOptions.columns.length).toEqual(columns.length);
      expect(component.gridOptions.columns).toEqual(columns);
      expect(component.gridOptions.toolbarOptions.visible).toBeTrue();
      expect(component.gridOptions.toolbarOptions.items.length).toEqual(1);
      expect(component.gridOptions.toolbarOptions.items).toEqual(jasmine.objectContaining([]));
    });

    it('should set the dataSource with the sorted tags list from tagsForCategory$', () => {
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
      const wbsCategoryGridConfig: WbsTagsGridConfig = TestBed.inject(WbsTagsGridConfig);
      wbsCategoryGridConfig.getGridOptions = jasmine.createSpy('getGridOptions').and.returnValue(<any>{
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
      wbsFacade.tagsForCategory$ = of([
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

      let items: LoadResult<any>;
      (component.gridOptions.dataSource as DataSource)
        .store()
        .load()
        .then((res) => (items = res));

      expect(items).toEqual(expectedTagList);
    });
  });

  describe('onSelectionChanged', () => {
    it('should disable delete button if there is no selection', (done) => {
      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;

      component.onSelectionChanged({});
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disable) => {
        expect(disable).toBeTrue();
        done();
      });
    });

    it('should enable delete button if there is a selection', (done) => {
      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;

      component.onSelectionChanged([{ id: '1', name: 'test', forestId: '1', treeId: '1' }]);
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disable) => {
        expect(disable).toBeFalse();
        done();
      });
    });

    it('should set tooltip for disabled delete button', (done) => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').withArgs('workBreakdownStructure.deleteTag').and.returnValue("Delete Tag");

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;

      component.onSelectionChanged([{ id: '1', name: 'test', forestId: '1', treeId: '1' }]);
      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltipText) => {
        expect(tooltipText).toEqual("Delete Tag");
        done();
      });
    });

    it('should set tooltip for enable delete button', (done) => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').withArgs('workBreakdownStructure.selectTagToDelete').and.returnValue("To delete a tag, select a row");

      const fixture = TestBed.createComponent(CompanyTagsComponent);
      const component = fixture.componentInstance;

      component.onSelectionChanged({});
      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltipText) => {
        expect(tooltipText).toEqual("To delete a tag, select a row");
        done();
      });
    });
  });
});
