import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchButtonsComponent } from './search-buttons.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { ContentDataFacade } from '@hcworkspace/content-data';
import { of } from 'rxjs';

describe('SearchButtonsComponent', () => {
  let component: SearchButtonsComponent;
  let fixture: ComponentFixture<SearchButtonsComponent>;

  const contentDataFacade: ContentDataFacade = <any>{
    get loaded$() {
      return;
    },
    get allContentData$() {
      return;
    },
    get selectedContentData$() {
      return;
    },
    get selectedContentId$() {
      return of();
    },
    loadAll(contentData) {},
    selectRowItem(item) {},
    onAddNewBDItem(item) {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      declarations: [ SearchButtonsComponent ],
      providers: [
        { provide: ContentDataFacade, useFactory: () => contentDataFacade }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchButtonsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
