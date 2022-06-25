import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchButtonsComponent } from './search-buttons.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { ContentDataFacade } from '@hcworkspace/hcui/legacy/content-data';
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
    onAddNewBDItem(item) {},
    clearContentData() {},
    clearSelectedId() {},
    loadDataSourceItems() {},
    cancelLoadPaging() {},
    cancelLoadItemDetails() {},
  };

  contentDataServiceStub = <any>{
    setSearchItemStatus: () => {},
    setJobItemStatus: () => {},
    setItemEntryId: () => {},
    get searchItemStatus$() {
      return of(false);
    },
    get jobItemStatus$() {
      return of(true);
    },
    showItemDetails: () => {},
    get showItemDetails$() {
      return of(true);
    },
    showDetailsSpinner() {
      return;
    },
    setIsSearchingStatus() {},
    showGridSpinner: () => {},
    showNoItemDetails() {},
    resetPageOnSearch() {},
  };

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DevextremeTestDoublesModule],
        declarations: [SearchButtonsComponent],
        providers: [
          { provide: ContentDataFacade, useFactory: () => contentDataFacade },
          { provide: ContentDataService, useFactory: () => contentDataServiceStub },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchButtonsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should cancel search', () => {
    const service: ContentDataService = TestBed.inject(ContentDataService);

    const setItemSpy = spyOn(service, 'setSearchItemStatus');
    component.onCancel();

    expect(setItemSpy).toHaveBeenCalled();
    expect(component.isSearchItemVisible).toBeDefined();
    expect(component.isSearchItemVisible).toBeFalsy();
  });

  it('should clear the grid on cancel', () => {
    const facade: ContentDataFacade = TestBed.inject(ContentDataFacade);

    const clearContentDataSpy = spyOn(facade, 'clearContentData');
    component.onCancel();

    expect(clearContentDataSpy).toHaveBeenCalled();
  });

  it('should clear itemDetails on cancel', () => {
    const service: ContentDataService = TestBed.inject(ContentDataService);

    const showItemDetailsSpy = spyOn(service, 'showItemDetails');
    component.onCancel();

    expect(showItemDetailsSpy).toHaveBeenCalledWith(false);
  });

  it('should search and create new item', () => {
    const service: ContentDataService = TestBed.inject(ContentDataService);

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

  it('btnSelectItem should be disabled initially, selectedContentId$ value is null', () => {
    const facade: ContentDataFacade = TestBed.inject(ContentDataFacade);
    spyOnProperty(facade, 'selectedContentId$').and.returnValue(of(null));

    //create component in order to test ngOnInit
    fixture = TestBed.createComponent(SearchButtonsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.btnSelectItem).toBeDefined();
    expect(component.btnSelectItem.disabled).toBe(true);
  });

  it('btnSelectItem should be disabled initially, selectedContentId$ value is undefined', () => {
    const facade: ContentDataFacade = TestBed.inject(ContentDataFacade);
    spyOnProperty(facade, 'selectedContentId$').and.returnValue(of(undefined));

    //create component in order to test ngOnInit
    fixture = TestBed.createComponent(SearchButtonsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.btnSelectItem).toBeDefined();
    expect(component.btnSelectItem.disabled).toBe(true);
  });

  it('btnSelectItem should be enabled when an item is selected', () => {
    const facade: ContentDataFacade = TestBed.inject(ContentDataFacade);
    spyOnProperty(facade, 'selectedContentId$').and.returnValue(of('123'));

    //create component in order to test ngOnInit
    fixture = TestBed.createComponent(SearchButtonsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.btnSelectItem).toBeDefined();
    expect(component.btnSelectItem.disabled).toBe(false);
  });

  it('should disable button after selected item is used', () => {
    const service: ContentDataService = TestBed.inject(ContentDataService);
    const facade: ContentDataFacade = TestBed.inject(ContentDataFacade);

    const setItemSpy = spyOn(service, 'setSearchItemStatus');
    const FITTING_ID = '1235';
    spyOnProperty(facade, 'selectedContentId$').and.returnValue(of(FITTING_ID));
    spyOn(service, 'setItemEntryId');

    //create component in order to test ngOnInit
    fixture = TestBed.createComponent(SearchButtonsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.onSelectItem();

    expect(service.setItemEntryId).toHaveBeenCalledWith(FITTING_ID);

    expect(setItemSpy).toHaveBeenCalledWith(false);
    expect(component.isSearchItemVisible).toBeFalsy();

    expect(component.btnSelectItem).toBeDefined();
    expect(component.btnSelectItem.disabled).toBe(true);
  });

  it('should reset the data when resetData is called', () => {
    const facade: ContentDataFacade = TestBed.inject(ContentDataFacade);
    const service: ContentDataService = TestBed.inject(ContentDataService);

    const clearContentDataSpy = spyOn(facade, 'clearContentData');
    const cancelLoadPagingSpy = spyOn(facade, 'cancelLoadPaging');
    const cancelLoadItemDetailsSpy = spyOn(facade, 'cancelLoadItemDetails');
    const showItemDetailsSpy = spyOn(service, 'showItemDetails');
    const showDetailsSpinnerSpy = spyOn(service, 'showDetailsSpinner');
    const setSearchItemStatusSpy = spyOn(service, 'setSearchItemStatus');
    const setIsSearchingStatusSpy = spyOn(service, 'setIsSearchingStatus');
    const showGridSpinnerSpy = spyOn(service, 'showGridSpinner');
    const showNoItemDetails = spyOn(service, 'showNoItemDetails');
    const resetPageOnSearchSpy = spyOn(service, 'resetPageOnSearch');

    component.resetData();

    expect(clearContentDataSpy).toHaveBeenCalled();
    expect(cancelLoadPagingSpy).toHaveBeenCalled();
    expect(cancelLoadItemDetailsSpy).toHaveBeenCalled();
    expect(showItemDetailsSpy).toHaveBeenCalledWith(false);
    expect(showDetailsSpinnerSpy).toHaveBeenCalledWith(false);
    expect(setSearchItemStatusSpy).toHaveBeenCalledWith(false);
    expect(setIsSearchingStatusSpy).toHaveBeenCalledWith(false);
    expect(showGridSpinnerSpy).toHaveBeenCalledWith(false);
    expect(showNoItemDetails).toHaveBeenCalledWith(false);
    expect(component.btnSelectItem.disabled).toEqual(true);
    expect(resetPageOnSearchSpy).toHaveBeenCalledWith(true);
  });
});
