import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { SearchComponent } from './search.component';
import { of } from 'rxjs';
import { ContentDataService } from '@hcworkspace/content-data';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { LicenseFacade } from '@hcworkspace/persist';

describe('SearchComponent', () => {
  let component: SearchComponent;
  let fixture: ComponentFixture<SearchComponent>;

  const contentDataService: ContentDataService = <any>{
    get onItemToSearch() {
      return of();
    },
    searchBuildingData() {
      return of();
    },
    setNoDataGridText() {
      return of();
    },
    showGridSpinner() {
      return of();
    },
    showItemDetails() {
      return of();
    },
    setNoDataDetailsText() {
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

  const licenseFacadeStub = {
    get isUkLicenseFlag$() {
      return of(true);
    }
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, DevextremeTestDoublesModule],
      declarations: [SearchComponent],
      providers: [
        { provide: ContentDataService, useFactory: () => contentDataService },
        { provide: ContentDataFacade, useFactory: () => contentDataFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub }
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

  it('should hide imperial checkbox when isUkLicenseFlag$ is true', () => {
    expect(component.isUkLicenseFlag$).toBeDefined;

    const emits = [];
    component.isUkLicenseFlag$.subscribe(data => {
      emits.push(data);
    });

    expect(emits.length).toBe(1);
    expect(emits[0]).toBeTruthy();

    const unitsIDCheckbox = fixture.debugElement.nativeElement.querySelector("[dataField='unitsOriginID']");
    expect(unitsIDCheckbox).toBeNull();
  });

  it('should emit "" for noDataGridText', () => {
    const service = TestBed.get(ContentDataService);
    const noDataGridTextSpy = spyOn(service, 'setNoDataGridText');

    component.onSearch();

    expect(noDataGridTextSpy).toHaveBeenCalledWith('');
  });

  it('should call showGridSpinner with true', () => {
    const service = TestBed.get(ContentDataService);
    const showGridSpinnerSpy = spyOn(service, 'showGridSpinner');

    component.onSearch();

    expect(showGridSpinnerSpy).toHaveBeenCalledWith(true);
  });

  it('should call showItemDetails with false', () => {
    const service = TestBed.get(ContentDataService);
    const showItemDetailsSpy = spyOn(service, 'showItemDetails');

    component.onSearch();

    expect(showItemDetailsSpy).toHaveBeenCalledWith(false);
  });

  it('should call setNoDataDetailsText with a message', () => {
    const service = TestBed.get(ContentDataService);
    const setNoDataDetailsTextSpy = spyOn(service, 'setNoDataDetailsText');

    component.onSearch();

    expect(setNoDataDetailsTextSpy).toHaveBeenCalledWith('Please select an item to show more details');
  });
});
