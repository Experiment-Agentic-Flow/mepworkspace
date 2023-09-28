import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ContentListComponent } from './content-list.component';
import { Subject } from 'rxjs';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { ListsFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { ContentListTreeComponent } from '../components/content-list-tree/content-list-tree.component';
import { ContentListGridComponent } from '../components/content-list-grid/content-list-grid.component';

describe('ContentListComponent', () => {
  let component: ContentListComponent;
  let fixture: ComponentFixture<ContentListComponent>;
  let listsFacade: ListsFacade;

  beforeEach(waitForAsync(() => {
    listsFacade = MockService(ListsFacade);
    spyOnAllFunctions(ListsFacade);
    listsFacade.categories$ = new Subject<string[]>();
    listsFacade.lists$ = new Subject<ContentList[]>();

    TestBed.configureTestingModule({
      imports: [],
      declarations: [
        ContentListComponent,
        MockComponent(SplitComponent),
        MockComponent(ContentListTreeComponent),
        MockComponent(ContentListGridComponent),
        MockDirective(SplitAreaDirective),
      ],
      providers: [
        {
          provide: ListsFacade,
          useValue: listsFacade,
        },
      ],
    }).compileComponents();
  }));

  function initComponent() {
    fixture = TestBed.createComponent(ContentListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });
});
