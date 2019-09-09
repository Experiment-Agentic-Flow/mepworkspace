import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { SearchComponent } from './search.component';
import { of } from 'rxjs';
import { ContentDataService } from '@hcworkspace/content-data';
import { ContentDataFacade } from '../../+state/content-data.facade';

describe('SearchComponent', () => {
  let component: SearchComponent;
  let fixture: ComponentFixture<SearchComponent>;

  const contentDataService: ContentDataService = <any>{
    get onItemToSearch() {
      return of();
    },
    searchBuildingData() {
      return of();
    }
  };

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
      return;
    },
    loadAll(contentData) {},
    selectRowItem(item) {},
    onAddNewBDItem(item) {},
    clearContentData() {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, DevextremeTestDoublesModule],
      declarations: [SearchComponent],
      providers: [
        { provide: ContentDataService, useFactory: () => contentDataService },
        { provide: ContentDataFacade, useFactory: () => contentDataFacade }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call contentDataFacade loadAll action', () => {
    const facade = TestBed.get(ContentDataFacade);
    const loadAllSpy = spyOn(facade, 'loadAll');

    component.onSearch();

    expect(loadAllSpy).toHaveBeenCalled();
  });

  it('should reset form', () => {
    component.searchForm = <any>{
      instance: {
        resetValues() {},
        validate() {
          return { isValid: true };
        }
      }
    };
    const spy = spyOn(component.searchForm.instance, 'resetValues');
    component.resetForm();
    expect(spy).toHaveBeenCalled();
  });

  it('should clear content data results in the grid', () => {
    const facade = TestBed.get(ContentDataFacade);
    const clearContentDataSpy = spyOn(facade, 'clearContentData');

    component.onSearch();

    expect(clearContentDataSpy).toHaveBeenCalled();
  });
});
