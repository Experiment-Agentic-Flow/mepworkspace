import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContentListItemsGridComponent } from './content-list-items-grid.component';
import {
  ContentListGridFacade,
  CustomStoreProviderService,
} from '@hcworkspace/shared/content/list-management/data-access';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { Subject, of } from 'rxjs';
import CustomStore from 'devextreme/data/custom_store';
import { By } from '@angular/platform-browser';

describe('ContentListItemsGridComponent', () => {
  let fixture: ComponentFixture<ContentListItemsGridComponent>;
  let component: ContentListItemsGridComponent;

  beforeEach(async () => {
    const customStoreProviderService = MockService(CustomStoreProviderService);

    const contentListGridFacade = MockService(ContentListGridFacade);
    contentListGridFacade.selectedList$ = new Subject<ContentList>();

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        ContentListItemsGridComponent,
        MockComponent(MEPGridComponent),
        MockComponent(MepToolbarComponent),
      ],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
        {
          provide: ContentListGridFacade,
          useFactory: () => contentListGridFacade,
        },
        {
          provide: CustomStoreProviderService,
          useFactory: () => customStoreProviderService,
        },
      ],
    })
      .overrideComponent(ContentListItemsGridComponent, {
        set: {
          providers: [
            {
              provide: ContentListGridFacade,
              useFactory: () => contentListGridFacade,
            },
            {
              provide: CustomStoreProviderService,
              useFactory: () => customStoreProviderService,
            },
          ],
        },
      })
      .compileComponents();
  });

  function initializeComponent() {
    fixture = TestBed.createComponent(ContentListItemsGridComponent);
    component = fixture.componentInstance;
    component.columnOptions = [
      {
        caption: 'test',
        dataField: 'test',
      },
    ];
    fixture.detectChanges();
  }

  it('should create', () => {
    initializeComponent();

    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    describe('gridOptions configuration', () => {
      describe('noDataInfographic', () => {
        it('should set a translate no data infographic title', () => {
          const contentListGridFacade = TestBed.inject(ContentListGridFacade);
          contentListGridFacade.selectedList$ = of({
            id: '1234',
            description: 'test1',
          } as ContentList);

          const translocoService = TestBed.inject(TranslocoService);
          translocoService.translate = jasmine
            .createSpy('translate')
            .and.returnValue('')
            .withArgs('listManagement.contentListsGrid.noItems')
            .and.returnValue('translated-title');

          initializeComponent();

          const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
          expect(mepGrid.gridOptions.noDataInfoGraphic.title).toEqual('translated-title');
        });

        it('should set a translate no data infographic message', () => {
          const contentListGridFacade = TestBed.inject(ContentListGridFacade);
          contentListGridFacade.selectedList$ = of({
            id: '1234',
            description: 'test1',
          } as ContentList);

          const translocoService = TestBed.inject(TranslocoService);
          translocoService.translate = jasmine
            .createSpy('translate')
            .and.returnValue('')
            .withArgs('listManagement.contentListsGrid.noItemsDescription')
            .and.returnValue('translated-message');

          initializeComponent();

          const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
          expect(mepGrid.gridOptions.noDataInfoGraphic.message).toEqual('translated-message');
        });

        it('should configure no data infographic to show always', () => {
          const contentListGridFacade = TestBed.inject(ContentListGridFacade);
          contentListGridFacade.selectedList$ = of({
            id: '1234',
            description: 'test1',
          } as ContentList);

          initializeComponent();

          const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
          expect(mepGrid.gridOptions.noDataInfoGraphic.showOnlyOnInitialLoad).toBeFalsy();
        });
      });

      it('should configure the ToolBar on the Grid', () => {
        initializeComponent();

        expect(component.gridOptions.toolbarOptions.items[0]).toEqual(
          jasmine.objectContaining({
            template: 'createAction',
            location: 'after',
          })
        );
      });

      it('should set the dataSource to a CustomStore by calling createCustomStore with correct listId', () => {
        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        contentListGridFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
        } as ContentList);

        const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
        let capturedListIdResolver: () => string;
        spyOn(customStoreProviderService, 'createCustomStore').and.callFake((listIdResolver: () => string) => {
          capturedListIdResolver = listIdResolver;
          return new CustomStore();
        });

        initializeComponent();

        const resolvedListId = capturedListIdResolver();
        expect(customStoreProviderService.createCustomStore).toHaveBeenCalled();
        expect(resolvedListId).toEqual('1234');
        expect(component.gridOptions.dataSource).toBeInstanceOf(CustomStore);
      });
    });

    it('should set selectedListId', () => {
      const expectedContentList = {
        id: '1234',
        description: 'test1',
      } as ContentList;

      const contentListGridFacade = TestBed.inject(ContentListGridFacade);
      contentListGridFacade.selectedList$ = of(expectedContentList);

      initializeComponent();

      expect(component.selectedListId).toEqual(expectedContentList.id);
    });

    it('should refresh the grid when isAddListItemOpen is false', () => {
      initializeComponent();

      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            refresh: jasmine.createSpy('refresh'),
          },
        },
      };

      component.isAddListItemOpen = false;
      fixture.detectChanges();

      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
    });

    describe('selectedList', () => {
      it('should set selectedListId when selectedList is changed', () => {
        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        contentListGridFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
        } as ContentList);

        initializeComponent();

        expect(component.selectedListId).toEqual('1234');
      });

      it('should refresh the grid when selectedList is changed', () => {
        initializeComponent();
        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        contentListGridFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
        } as ContentList);

        component.mepGrid = <any>{
          dxGrid: {
            instance: {
              refresh: jasmine.createSpy('refresh'),
            },
          },
        };

        component.ngOnInit();

        expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
      });
    });
  });

  describe('Toolbar Item', () => {
    it('addContentListItem should emit openAddListItem event', () => {
      initializeComponent();
      spyOn(component.addItemClicked, 'emit');
      component.gridOptions.toolbarOptions.items[0].itemClicked('test');

      expect(component.addItemClicked.emit).toHaveBeenCalledWith(true);
    });
  });
});
