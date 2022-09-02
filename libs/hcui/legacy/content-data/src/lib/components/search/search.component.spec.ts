import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { SearchComponent } from './search.component';
import { of } from 'rxjs';
import { ContentDataService } from '@hcworkspace/hcui/legacy/content-data';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { StateService } from '../../application-services/state.service';
import { using } from 'jasmine-test-cases';

describe('SearchComponent', () => {
  let component: SearchComponent;
  let fixture: ComponentFixture<SearchComponent>;

  const contentDataService: ContentDataService = <any>{
    get onItemToSearch$() {
      return of();
    },
    get searchItemStatus$() {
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
    setItemEntryId() {
      return;
    },
    showDetailsSpinner() {
      return;
    },
    setIsSearchingStatus() {},
    showNoItemDetails() {
      return of();
    },
    resetPageOnSearch() {},
  };

  const contentDataFacade: ContentDataFacade = <any>{
    get loaded$() {
      return of(true);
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
    get isSearchingStatus() {
      return of(false);
    },
    loadAll(contentData) {},
    selectRowItem(item) {},
    onAddNewBDItem(item) {},
    clearContentData() {},
    clearSelectedId() {},
    loadDataSourceItems() {},
    cancelLoadPaging() {},
    cancelLoadItemDetails() {},
  };

  const contentDataStateServiceStub = <any>{
    get isUkLicense$() {
      return of(true);
    },
    get isEUContent$() {
      return of(true);
    },
    selectedEstimate$: of({ industry: '' }),
  };

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [HttpClientTestingModule, DevextremeTestDoublesModule],
        declarations: [SearchComponent],
        providers: [
          { provide: ContentDataService, useFactory: () => contentDataService },
          { provide: ContentDataFacade, useFactory: () => contentDataFacade },
          { provide: StateService, useFactory: () => contentDataStateServiceStub },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should reset form', () => {
    component.searchForm = <any>{
      instance: {
        resetValues() {},
        validate() {
          return { isValid: true };
        },
      },
    };
    const facade = TestBed.inject(ContentDataFacade);
    const service = TestBed.inject(ContentDataService);

    const spy = spyOn(component.searchForm.instance, 'resetValues');
    const clearContentDataSpy = spyOn(facade, 'clearContentData');
    const clearSelectedIdSpy = spyOn(facade, 'clearSelectedId');
    const cancelLoadPagingSpy = spyOn(facade, 'cancelLoadPaging');
    const cancelLoadItemDetailsSpy = spyOn(facade, 'cancelLoadItemDetails');
    const showItemDetailsSpy = spyOn(service, 'showItemDetails');
    const showDetailsSpinnerSpy = spyOn(service, 'showDetailsSpinner');
    const isSearchingStatusSpy = spyOn(service, 'setIsSearchingStatus');
    const showGridSpinnerSpy = spyOn(service, 'showGridSpinner');
    const showNoItemDetailsSpy = spyOn(service, 'showNoItemDetails');
    const resetPageOnSearchSpy = spyOn(service, 'resetPageOnSearch');

    component.resetForm();

    expect(clearSelectedIdSpy).toHaveBeenCalled();
    expect(clearContentDataSpy).toHaveBeenCalled();
    expect(cancelLoadPagingSpy).toHaveBeenCalled();
    expect(cancelLoadItemDetailsSpy).toHaveBeenCalled();
    expect(showItemDetailsSpy).toHaveBeenCalledWith(false);
    expect(showDetailsSpinnerSpy).toHaveBeenCalledWith(false);
    expect(isSearchingStatusSpy).toHaveBeenCalledWith(false);
    expect(showGridSpinnerSpy).toHaveBeenCalledWith(false);
    expect(showNoItemDetailsSpy).toHaveBeenCalledWith(false);
    expect(spy).toHaveBeenCalled();
    expect(resetPageOnSearchSpy).toHaveBeenCalledWith(true);
  });

  it('should clear content data results in the grid', () => {
    const facade = TestBed.inject(ContentDataFacade);
    const clearContentDataSpy = spyOn(facade, 'clearContentData');

    component.onSearch();

    expect(clearContentDataSpy).toHaveBeenCalled();
  });

  it('should hide imperial checkbox when isEUContent$ is true', () => {
    expect(component.isEUContent$).toBeDefined;

    const emits = [];
    component.isEUContent$.subscribe((data) => {
      emits.push(data);
    });

    expect(emits.length).toBe(1);
    expect(emits[0]).toBeTruthy();

    const unitsIDCheckbox = fixture.debugElement.nativeElement.querySelector("[dataField='unitsOriginID']");
    expect(unitsIDCheckbox).toBeNull();
  });

  it('should emit "" for noDataGridText', () => {
    const service = TestBed.inject(ContentDataService);
    const noDataGridTextSpy = spyOn(service, 'setNoDataGridText');

    component.onSearch();

    expect(noDataGridTextSpy).toHaveBeenCalledWith('');
  });

  describe('onSearch', () => {
    using
      .cases([true, 1], [false, null])
      .it(
        'should call contentDataFacade loadAll action and set catalogBody.industry to the selected Estimates industry',
        (inputUnitsOriginID, outputUnitsOriginID) => {
          const facade = TestBed.inject(ContentDataFacade);
          const stateService = TestBed.inject(StateService);
          const loadAllSpy = spyOn(facade, 'loadAll');

          component.searchItem = {
            manufacturerID: 123445,
            searchTerm: 'test',
            unitsOriginID: inputUnitsOriginID,
          };
          stateService.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical });
          component.onSearch();

          expect(loadAllSpy).toHaveBeenCalledWith({
            searchWords: 'test',
            unitsOriginID: outputUnitsOriginID,
            manufacturerID: 123445,
            industry: DiscriminatorIndustry.Electrical,
          });
        }
      );

    it('should call showGridSpinner, setIsSearchingStatus and resetPageOnSearchSpy with true when onSearch is called', () => {
      const service = TestBed.inject(ContentDataService);
      const showGridSpinnerSpy = spyOn(service, 'showGridSpinner');
      const setIsSearchingStatusSpy = spyOn(service, 'setIsSearchingStatus');
      const resetPageOnSearchSpy = spyOn(service, 'resetPageOnSearch');

      component.onSearch();

      expect(showGridSpinnerSpy).toHaveBeenCalledWith(true);
      expect(setIsSearchingStatusSpy).toHaveBeenCalledWith(true);
      expect(resetPageOnSearchSpy).toHaveBeenCalledWith(true);
    });

    it('should call showItemDetails, showDetailsSpinner and showNoItemDetails with false when onSearch is called', () => {
      const service = TestBed.inject(ContentDataService);
      const showItemDetailsSpy = spyOn(service, 'showItemDetails');
      const showDetailsSpinnerSpy = spyOn(service, 'showDetailsSpinner');
      const showNoItemDetailsSpy = spyOn(service, 'showNoItemDetails');

      component.onSearch();

      expect(showItemDetailsSpy).toHaveBeenCalledWith(false);
      expect(showDetailsSpinnerSpy).toHaveBeenCalledWith(false);
      expect(showNoItemDetailsSpy).toHaveBeenCalledWith(false);
    });

    it('should set the selectedId to null when onSearch() is called', () => {
      const facade = TestBed.inject(ContentDataFacade);
      const clearSelectedIdSpy = spyOn(facade, 'clearSelectedId');

      component.onSearch();

      expect(clearSelectedIdSpy).toHaveBeenCalled();
    });

    it('should call cancelLoadPaging, clearContentData, clearSelectedId and cancelLoadItemDetails when onSearch is called', () => {
      const facade = TestBed.inject(ContentDataFacade);

      const clearContentDataSpy = spyOn(facade, 'clearContentData');
      const clearSelectedIdSpy = spyOn(facade, 'clearSelectedId');
      const cancelLoadPagingSpy = spyOn(facade, 'cancelLoadPaging');
      const cancelLoadItemDetailsSpy = spyOn(facade, 'cancelLoadItemDetails');

      component.onSearch();

      expect(clearSelectedIdSpy).toHaveBeenCalled();
      expect(clearContentDataSpy).toHaveBeenCalled();
      expect(cancelLoadPagingSpy).toHaveBeenCalled();
      expect(cancelLoadItemDetailsSpy).toHaveBeenCalled();
    });
  });

  it('should trigger click on the call btnSearchItemDB', () => {
    let divElement = document.createElement('div');
    document.getElementById = jasmine.createSpy().and.returnValue(divElement);
    const searcBtnClickSpy = spyOn(document.getElementById('btnSearchItemDB'), 'click');

    component.triggerClickOnSearchBtn();

    expect(searcBtnClickSpy).toHaveBeenCalled();
  });

  it('should set searchItem.searchTerm when an item is searched', () => {
    const itemToSearch = 'pipe';
    const service = TestBed.inject(ContentDataService);
    spyOnProperty(service, 'onItemToSearch$').and.returnValue(of(itemToSearch));

    fixture = TestBed.createComponent(SearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.searchItem.searchTerm).toEqual(itemToSearch);
  });

  it('should focus search window when an item is searched', (done) => {
    const service = TestBed.inject(ContentDataService);
    spyOnProperty(service, 'searchItemStatus$').and.returnValue(of(true));

    fixture = TestBed.createComponent(SearchComponent);
    component = fixture.componentInstance;
    component.searchTermTextBoxInstance = <any>{ instance: { focus() {} } };
    const focusSpy = spyOn(component.searchTermTextBoxInstance.instance, 'focus');
    fixture.detectChanges();

    setTimeout(() => {
      expect(focusSpy).toHaveBeenCalled();
      done();
    }, 1000);
  });

  it('should not focus search window when an item is not searched', (done) => {
    const service = TestBed.inject(ContentDataService);
    spyOnProperty(service, 'searchItemStatus$').and.returnValue(of(false));

    fixture = TestBed.createComponent(SearchComponent);
    component = fixture.componentInstance;
    component.searchTermTextBoxInstance = <any>{ instance: { focus() {} } };
    const focusSpy = spyOn(component.searchTermTextBoxInstance.instance, 'focus');
    fixture.detectChanges();

    setTimeout(() => {
      expect(focusSpy).not.toHaveBeenCalled();
      done();
    }, 1000);
  });
});
