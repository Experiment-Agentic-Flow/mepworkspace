import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ContentListComponent } from './content-list.component';
import { Subject } from 'rxjs';
import { MockService } from 'ng-mocks';
import { ContentListsFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';

describe('ContentListComponent', () => {
  let component: ContentListComponent;
  let fixture: ComponentFixture<ContentListComponent>;
  let contentListsFacade: ContentListsFacade;

  beforeEach(waitForAsync(() => {
    contentListsFacade = MockService(ContentListsFacade);
    spyOnAllFunctions(contentListsFacade);
    contentListsFacade.categories$ = new Subject<string[]>();
    contentListsFacade.contentLists$ = new Subject<ContentList[]>();

    TestBed.configureTestingModule({
      imports: [],
      declarations: [ContentListComponent],
      providers: [
        {
          provide: ContentListsFacade,
          useValue: contentListsFacade,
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
