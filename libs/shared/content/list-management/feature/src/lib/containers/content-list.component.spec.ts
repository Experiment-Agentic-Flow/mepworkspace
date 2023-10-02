import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ContentListComponent } from './content-list.component';
import { Subject } from 'rxjs';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { ContentListsFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { ContentListTreeComponent } from '../components/content-list-tree/content-list-tree.component';
import { ContentListGridComponent } from '../components/content-list-grid/content-list-grid.component';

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
      declarations: [
        ContentListComponent,
        MockComponent(SplitComponent),
        MockComponent(ContentListTreeComponent),
        MockComponent(ContentListGridComponent),
        MockDirective(SplitAreaDirective),
      ],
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
