import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { ContentListGridComponent } from './content-list-grid.component';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { ContentListsFacade } from '@hcworkspace/shared/content/list-management/data-access';

describe('ContentListGridComponent', () => {
  let contentListsFacade: ContentListsFacade;
  let fixture: ComponentFixture<ContentListGridComponent>;
  let component: ContentListGridComponent;

  beforeEach(async () => {
    contentListsFacade = MockService(ContentListsFacade);
    contentListsFacade.contentListLoaded$ = EMPTY;
    contentListsFacade.selectedContentList$ = EMPTY;
    contentListsFacade.items$ = EMPTY;
    contentListsFacade.itemsLoaded$ = EMPTY;

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ContentListGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
        {
          provide: ContentListsFacade,
          useValue: contentListsFacade,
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
    it('should set selectedContentListId', () => {
      const expectedContentList = {
        id: '1234',
        description: 'test1',
      } as ContentList;

      contentListsFacade.selectedContentList$ = of(expectedContentList);

      initializeComponent();

      expect(component.selectedContentListId).toEqual(expectedContentList.id);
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
        contentListsFacade.items$ = of(testCase);

        initializeComponent();

        expect(component.hasItems).toEqual(testCase.length > 0);
      });
    });

    it('should set contentListLoaded', () => {
      contentListsFacade.contentListLoaded$ = of(true);

      initializeComponent();

      expect(component.contentListLoaded$).toBeTruthy();
    });
  });
});
