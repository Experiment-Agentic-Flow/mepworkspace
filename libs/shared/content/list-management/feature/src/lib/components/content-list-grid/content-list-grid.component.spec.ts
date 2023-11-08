import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContentListGridFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, Subject, of } from 'rxjs';
import { ContentListGridConfig } from './configuration/content-list-grid.config';
import { ContentListGridComponent } from './content-list-grid.component';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';

describe('ContentListGridComponent', () => {
  let fixture: ComponentFixture<ContentListGridComponent>;
  let component: ContentListGridComponent;

  beforeEach(async () => {
    const contentListGridConfigStub = {
      getGridOptions() {
        return {
          editing: {
            mode: '',
            refreshMode: '',
          },
          scrolling: {
            showScrollbar: '',
            rowRenderingMode: '',
            mode: '',
          },
          paging: {
            pageSize: 0,
          },
          toolbarOptions: {
            visible: false,
            items: [],
          },
          remoteOperations: false,
          wordWrapEnabled: false,
          hoverStateEnabled: false,
        };
      },
    };

    const contentListGridFacade = MockService(ContentListGridFacade);
    contentListGridFacade.selectedList$ = new Subject<ContentList>();
    contentListGridFacade.items$ = EMPTY;
    contentListGridFacade.itemsLoaded$ = EMPTY;

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ContentListGridComponent, MockComponent(MEPGridComponent), MockComponent(MepToolbarComponent)],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
        {
          provide: ContentListGridFacade,
          useFactory: () => contentListGridFacade,
        },
        { provide: ContentListGridConfig, useFactory: () => contentListGridConfigStub },
      ],
    })
      .overrideComponent(ContentListGridComponent, {
        set: {
          providers: [
            {
              provide: ContentListGridFacade,
              useFactory: () => contentListGridFacade,
            },
          ],
        },
      })
      .compileComponents();
  });

  function initializeComponent() {
    fixture = TestBed.createComponent(ContentListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initializeComponent();

    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    describe('gridOptions configuration', () => {
      it('should set gridOptions', () => {
        const expectedGridOptions = TestBed.inject(ContentListGridConfig);

        initializeComponent();

        component.gridOptions.toolbarOptions.items = [];
        expect(component.gridOptions).toEqual(jasmine.objectContaining(expectedGridOptions.getGridOptions()));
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

    [
      [
        {
          id: '1234',
        },
      ],
      [],
    ].forEach((testCase) => {
      it('should set hasItems', () => {
        const items = [
          {
            id: '1234',
          },
        ];
        const contentListGridFacade = TestBed.inject(ContentListGridFacade);
        contentListGridFacade.items$ = of(testCase as any);

        initializeComponent();

        expect(component.hasItems).toEqual(testCase.length > 0);
      });
    });

    it('should set listsLoaded', () => {
      const contentListGridFacade = TestBed.inject(ContentListGridFacade);
      contentListGridFacade.listsLoaded$ = of(true);

      initializeComponent();

      expect(component.listsLoaded$).toBeTruthy();
    });
  });

  describe('Toolbar Item', () => {
    it('addContentListitem should emit openAddListItem event', () => {
      initializeComponent();
      spyOn(component.addItemClicked, 'emit');
      component.gridOptions.toolbarOptions.items[0].itemClicked('test');

      expect(component.addItemClicked.emit).toHaveBeenCalledWith(true);
    });
  });
});
