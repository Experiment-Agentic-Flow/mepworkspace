import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchButtonsComponent } from './search-buttons.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { ContentDataFacade } from '@hcworkspace/content-data';
import { of } from 'rxjs';
import { ContentDataService } from '../../services/content-data.service';

describe('SearchButtonsComponent', () => {
  let component: SearchButtonsComponent;
  let fixture: ComponentFixture<SearchButtonsComponent>;
  let contentDataServiceStub: ContentDataService;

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

  contentDataServiceStub = <any>{
    setSearchItemStatus: () => {},
    setJobItemStatus: () => {},
    get searchItemStatus$() {
      return of(false);
    },
    get jobItemStatus$() {
      return of(true);
    }
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      declarations: [SearchButtonsComponent],
      providers: [
        { provide: ContentDataFacade, useFactory: () => contentDataFacade },
        { provide: ContentDataService, useFactory: () => contentDataServiceStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchButtonsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should cancel search', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);

    const setItemSpy = spyOn(service, 'setSearchItemStatus');
    component.onCancel();

    expect(setItemSpy).toHaveBeenCalled();
    expect(component.isSearchItemVisible).toBeDefined();
    expect(component.isSearchItemVisible).toBeFalsy();
  });

  it('should search and create new item', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);

    const setItemSpy = spyOn(service, 'setSearchItemStatus');
    const setJobSpy = spyOn(service, 'setJobItemStatus');

    component.onCreateJobItem();

    expect(setItemSpy).toHaveBeenCalledWith(false);
    expect(setJobSpy).toHaveBeenCalledWith(true);

    expect(component.isSearchItemVisible).toBeDefined();
    expect(component.isSearchItemVisible).toBeFalsy();

    expect(component.isJobItemVisible).toBeDefined();
    expect(component.isJobItemVisible).toBeTruthy();
  });
});
