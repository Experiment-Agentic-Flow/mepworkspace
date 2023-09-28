import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { ContentListGridComponent } from './content-list-grid.component';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { ListsFacade } from '@hcworkspace/shared/content/list-management/data-access';

describe('ContentListGridComponent', () => {
  let listsFacade: ListsFacade;
  let fixture: ComponentFixture<ContentListGridComponent>;
  let component: ContentListGridComponent;

  beforeEach(async () => {
    listsFacade = MockService(ListsFacade);
    listsFacade.listsLoaded$ = EMPTY;
    listsFacade.selectedList$ = EMPTY;
    listsFacade.items$ = EMPTY;
    listsFacade.itemsLoaded$ = EMPTY;

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ContentListGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
        {
          provide: ListsFacade,
          useValue: listsFacade,
        },
      ],
    }).compileComponents();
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
    it('should set selectedListId', () => {
      const expectedContentList = {
        id: '1234',
        description: 'test1',
      } as ContentList;

      listsFacade.selectedList$ = of(expectedContentList);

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
        listsFacade.items$ = of(testCase);

        initializeComponent();

        expect(component.hasItems).toEqual(testCase.length > 0);
      });
    });

    it('should set listsLoaded', () => {
      listsFacade.listsLoaded$ = of(true);

      initializeComponent();

      expect(component.listsLoaded$).toBeTruthy();
    });
  });
});
