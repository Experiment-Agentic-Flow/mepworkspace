import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ContentListComponent } from './content-list.component';
import { MockComponent, MockDirective } from 'ng-mocks';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { ContentListTreeComponent } from '../components/content-list-tree/content-list-tree.component';
import { ContentListGridComponent } from '../components/content-list-grid/content-list-grid.component';

describe('ContentListComponent', () => {
  let component: ContentListComponent;
  let fixture: ComponentFixture<ContentListComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [],
      declarations: [
        ContentListComponent,
        MockComponent(SplitComponent),
        MockComponent(ContentListTreeComponent),
        MockComponent(ContentListGridComponent),
        MockDirective(SplitAreaDirective),
      ],
      providers: [],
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
