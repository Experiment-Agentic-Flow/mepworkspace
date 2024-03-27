import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsTagsGridComponent } from './wbs-tags-grid.component';
import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxDataGridComponent } from 'devextreme-angular';
import dxDataGrid, { EditorPreparingEvent } from 'devextreme/ui/data_grid';
import { MockComponent, MockService } from 'ng-mocks';

describe('WbsTagsGridComponent', () => {
   let fixture: ComponentFixture<WbsTagsGridComponent>;
   let component: WbsTagsGridComponent;
  @Component({
    selector: 'mep-grid',
    standalone: true,
  })
  class MepGridComponentStub { }
  const translocoServiceStub: TranslocoService = <any>{
    translateObject() {
      return {};
    },
    translate(item) {
      return item;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WbsTagsGridComponent],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      ],
      declarations: [MockComponent(MEPGridComponent),],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        WbsTagsGridComponent,
      ],
      declarations: [MockComponent(MEPGridComponent), MockComponent(MepToolbarComponent)],
    }).compileComponents();
    TestBed.overrideComponent(WbsTagsGridComponent, {
      set: {
        imports: [MepGridComponentStub],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      },
    });
  });

  function initializeComponent(withDetectChanges = true) {
    fixture = TestBed.createComponent(WbsTagsGridComponent);
    component = fixture.componentInstance;

    component.gridOptions = (<any>{
      columns: [],
      editing: {
        mode: 'cell',
      },
      dataSource: <any>{},
    }) as MEPGridOptions;
    if (withDetectChanges) fixture.detectChanges();
  }

  function getMockDxDataGrid() {
    return {
      instance: MockService(dxDataGrid, {
        addRow: jest.fn(),
        cancelEditData: jest.fn(),
        refresh: jest.fn(),
      }),
    } as DxDataGridComponent;
  }

  it('should create', () => {
    initializeComponent();

    expect(component).toBeTruthy();
  });

  describe('Create wbs tag', () => {
    describe('Toolbar buttons', () => {
      const queryCreateToolbarButton = () =>
      component.gridOptions.toolbarOptions.items.find((item) => item.id === 'createWbsTag');

      it('should have create tag in first position in the ToolBar on the Grid', () => {
        initializeComponent();

        expect(component.gridOptions.toolbarOptions.items[0]).toEqual(
          expect.objectContaining({
            template: 'createAction',
            location: 'after',
          })
        );
      });

      it('should contain the create button with createAction template', () => {
        initializeComponent(false);

        fixture.detectChanges();

        const createButton = queryCreateToolbarButton();

        expect(createButton).toEqual(expect.objectContaining({ template: 'createAction' }));
      });

      it('should display the button with translated text', () => {
        initializeComponent();
        const createButton = queryCreateToolbarButton();

        expect(createButton.text).toEqual('wbs.grid.toolbar.createTag');
      });
    });

    describe('New row', () => {
      it('should add a new row when the create tag button is clicked', () => {
        initializeComponent();
        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
        component.gridOptions.toolbarOptions.items.find((item) => item.id === 'createWbsTag').itemClicked({});

        expect(component.mepGrid.dxGrid.instance.addRow).toHaveBeenCalled();
      });
    });

    describe('Disable create tag', () => {
      it('should set createTagDisabled$ to false by default', () => {
        initializeComponent();
        expect(component.createTagDisabled$.value).toEqual(false);
      });

      it('should set createTagDisabled$ to false when onEditCanceled is called', () => {
        initializeComponent();
        component.gridOptions.onEditCanceled({} as any);

        expect(component.createTagDisabled$.value).toEqual(false);
      });

      it('should set createTagDisabled$ to true when onEditingStart is called', () => {
        initializeComponent();
        component.gridOptions.onEditingStart({} as any);

        expect(component.createTagDisabled$.value).toEqual(true);
      });

      it('should set createTagDisabled$ to false when onSaved is called', () => {
        initializeComponent();
        component.gridOptions.onSaved({} as any);

        expect(component.createTagDisabled$.value).toEqual(false);
      });
    });
  });
});
