import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import DataSource from 'devextreme/data/data_source';
import { StateService } from '../../application-services/state.service';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MEPGridComponent, MEPTemplateDirective } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemToReplaceGridComponent } from './takeoff-item-to-replace-grid.component';
import { MockComponent, MockDirective } from 'ng-mocks';
import { TakeoffItemToReplaceGridConfig } from './configuration/takeoff-item-to-replace-grid.config';
import { By } from '@angular/platform-browser';

describe('TakeoffItemToReplaceGridComponent', () => {
  let component: TakeoffItemToReplaceGridComponent;
  let fixture: ComponentFixture<TakeoffItemToReplaceGridComponent>;

   const getMockGridOptions = () => {
     return {
       editing: {
         mode: undefined,
       },
       scrolling: {
         showScrollbar: undefined,
       },
       selection: {
         showRowSelector: undefined,
       },
       filterRow: undefined,
       paging: {
         pageSize: undefined,
       },
       onContentReady: undefined,
       onEditorPreparing: undefined,
       onToolbarPreparing: undefined,
       onOptionChanged: undefined,
       onSelectionChanged: undefined,
       onRowRemoved: undefined,
       columns: [
         {
           dataField: 'catalogNumber',
         },
         {
           dataField: 'itemDescription',
         },
       ],
       stateStoring: { storageKey: '' },
       toolbarOptions: {},
     };
   };

   const gridConfigStub = {
     options: getMockGridOptions(),
     getSourceFilterValues() {},
   };

  beforeEach(() => {
    const stateServiceStub = {
      userId$: EMPTY,
      get currencySymbol$() {
        return of('US');
      },
    };
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        TakeoffItemToReplaceGridComponent,
        MockComponent(MEPGridComponent),
        MockDirective(MEPTemplateDirective),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TakeoffItemToReplaceGridConfig, useFactory: () => gridConfigStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TakeoffItemToReplaceGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('set grid configuration', () => {
    it('should set specific configuration to the grid', () => {
      const fixture = TestBed.createComponent(TakeoffItemToReplaceGridComponent);
      const component = fixture.componentInstance;

      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [
            <any>{ sizes: '1', quantity: 10 },
            <any>{ sizes: '1', quantity: 20 },
            <any>{ sizes: '2', quantity: 10 },
          ],
        },
      });
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();
      expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onScroll');
      expect(mepGrid.gridOptions.scrolling.rowRenderingMode).toEqual('standard');
      expect(mepGrid.gridOptions.scrolling.mode).toEqual('standard');
      expect(mepGrid.gridOptions.paging.pageSize).toEqual(0);
      expect(mepGrid.gridOptions.onContentReady).toBeUndefined();
      expect(mepGrid.gridOptions.editing.mode).toBeUndefined;
      expect(mepGrid.gridOptions.onOptionChanged).toBeUndefined();
      expect(mepGrid.gridOptions.onToolbarPreparing).toBeUndefined();
      expect(mepGrid.gridOptions.onRowRemoved).toBeUndefined();
      expect(mepGrid.gridOptions.onSelectionChanged).toBeUndefined();
      expect(mepGrid.gridOptions.onEditorPreparing).toBeUndefined();
      expect(mepGrid.gridOptions.filterRow).toBeUndefined();
      expect(mepGrid.gridOptions.allowColumnReordering).toBeTruthy();
      expect(mepGrid.gridOptions.selection.showRowSelector).toEqual(false);
      expect(mepGrid.gridOptions.toolbarOptions.showColumnPicker).toEqual(false);
    });
  });
});
