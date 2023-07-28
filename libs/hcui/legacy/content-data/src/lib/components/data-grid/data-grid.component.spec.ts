import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { DxDataGridModule } from 'devextreme-angular';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { MockDirective } from 'ng-mocks';
import { of } from 'rxjs';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { StateService } from '../../application-services/state.service';
import { ContentDataService } from '../../services/content-data.service';
import { DataGridComponent } from './data-grid.component';

describe('DataGridComponent', () => {
  let component: DataGridComponent;
  let fixture: ComponentFixture<DataGridComponent>;

  const contentDataServiceStub: ContentDataService = <any>{
    showItemDetails: () => {},
    showDetailsSpinner: () => {},
    showGridSpinner: () => {},
    showNoItemDetails: () => {},
    setNoDataGridText: () => {},
    setError: () => {},
    get error$() {
      return of();
    },
    getDataSourceItems: () => {},
    setIsSearchingStatus() {},
    resetPageOnSearch() {},
    get isPageResetOnSearch$() {
      return of();
    },
  };

  const contentDataFacade: ContentDataFacade = <any>{
    get loaded$() {
      return;
    },
    get allContentData$() {
      return hot('^a--b', { a: [], b: [] });
    },
    get selectedContentData$() {
      return;
    },
    get selectedContentId$() {
      return;
    },
    get gridColumns$() {
      return;
    },
    get itemDetails$() {
      return of();
    },
    loadAll() {},
    selectRowItem: function () {},
    onAddNewBDItem() {},
    loadGridColumns() {},
    clearContentData() {},
    loadItemDetails() {},
    loadDataSourceItems() {},
    cancelLoadPaging() {},
    cancelLoadItemDetails() {},
    clearSelectedId() {},
  };

  const contentDataStateServiceStub = <any>{
    isUkLicense$: of(true),
    get isEUContent$() {
      return of(true);
    },
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, DxDataGridModule],
      declarations: [DataGridComponent, MockDirective(SpinnerDirective)],
      providers: [
        { provide: ContentDataService, useFactory: () => contentDataServiceStub },
        { provide: ContentDataFacade, useFactory: () => contentDataFacade },
        { provide: StateService, useFactory: () => contentDataStateServiceStub },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call contentDataFacade selectRowItem', () => {
    const ID = '1234myId';

    spyOn(contentDataFacade, 'selectRowItem');

    fixture.detectChanges();

    component.rowClicked({ data: { fittingEntryID: ID } });

    expect(contentDataFacade.selectRowItem).toHaveBeenCalledWith(ID);
  });

  it('should showDetailsSpinner, hide item details, details text and no details text when tsiItemCode is defined', () => {
    const ID = '1234myId';

    const itemDetails = <any>{ tSIItemCode: '1234', manufacturerName: 'manufacturerName' };
    spyOnProperty(contentDataFacade, 'itemDetails$').and.returnValue(of(itemDetails));

    const service = TestBed.inject(ContentDataService);
    const detailsSpinnerSpy = spyOn(service, 'showDetailsSpinner');
    const showItemDetailsSpy = spyOn(service, 'showItemDetails');
    const noItemDetailsSpy = spyOn(service, 'showNoItemDetails');

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.rowClicked({ data: { tsiItemCode: ID } });

    expect(detailsSpinnerSpy).toHaveBeenCalledWith(true);
    expect(showItemDetailsSpy).toHaveBeenCalledWith(false);
    expect(noItemDetailsSpy).toHaveBeenCalledWith(false);
  });

  it('should set itemDetails, showItemDetails and spinner when results are defined', () => {
    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;

    const service = TestBed.inject(ContentDataService);
    const detailsSpinnerSpy = spyOn(service, 'showDetailsSpinner');
    const showItemDetailsSpy = spyOn(service, 'showItemDetails');
    const itemDetailsEventSpy = spyOn(component.itemDetailsEvent, 'emit');

    const itemDetails = <any>{ tSIItemCode: '1234', manufacturerName: 'manufacturerName' };
    spyOnProperty(contentDataFacade, 'itemDetails$').and.returnValue(of(itemDetails));

    fixture.detectChanges();

    expect(showItemDetailsSpy).toHaveBeenCalledWith(true);
    expect(detailsSpinnerSpy).toHaveBeenCalledWith(false);

    fixture.whenStable().then(() => {
      expect(itemDetailsEventSpy).toHaveBeenCalledWith(itemDetails);
    });
  });

  it('should NOT set itemDetails and NOT show spinner when results are undefined', () => {
    spyOnProperty(contentDataFacade, 'itemDetails$').and.returnValue(of(undefined));

    const service = TestBed.inject(ContentDataService);
    const detailsSpinnerSpy = spyOn(service, 'showDetailsSpinner');
    const showItemDetailsSpy = spyOn(service, 'showItemDetails');
    const itemDetailsEventSpy = spyOn(component.itemDetailsEvent, 'emit');

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    getTestScheduler().flush();
    fixture.detectChanges();

    expect(showItemDetailsSpy).toHaveBeenCalledWith(false);
    expect(detailsSpinnerSpy).toHaveBeenCalledWith(false);

    expect(itemDetailsEventSpy).not.toHaveBeenCalled();
  });

  it('should NOT set itemDetails and NOT show spinner when results are null', () => {
    spyOnProperty(contentDataFacade, 'itemDetails$').and.returnValue(of(null));

    const service = TestBed.inject(ContentDataService);
    const detailsSpinnerSpy = spyOn(service, 'showDetailsSpinner');
    const showItemDetailsSpy = spyOn(service, 'showItemDetails');
    const itemDetailsEventSpy = spyOn(component.itemDetailsEvent, 'emit');

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    getTestScheduler().flush();
    fixture.detectChanges();

    expect(showItemDetailsSpy).toHaveBeenCalledWith(false);
    expect(detailsSpinnerSpy).toHaveBeenCalledWith(false);

    expect(itemDetailsEventSpy).not.toHaveBeenCalled();
  });

  it('should display text "No results found" when results.length = 0', () => {
    const service = TestBed.inject(ContentDataService);
    const setNoDataGridTextSpy = spyOn(service, 'setNoDataGridText');
    const isSearchingStatusSpy = spyOn(service, 'setIsSearchingStatus');
    const showGridSpinnerSpy = spyOn(service, 'showGridSpinner');

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;

    component.firstInit = false;
    fixture.detectChanges();

    getTestScheduler().flush();
    fixture.detectChanges();

    expect(setNoDataGridTextSpy).toHaveBeenCalledWith('No results found');
    expect(isSearchingStatusSpy).toHaveBeenCalledWith(false);
    expect(showGridSpinnerSpy).toHaveBeenCalledWith(false);
  });

  it('should display text "No results found" when results == null', () => {
    const service = TestBed.inject(ContentDataService);
    const setNoDataGridTextSpy = spyOn(service, 'setNoDataGridText');
    const isSearchingStatusSpy = spyOn(service, 'setIsSearchingStatus');
    const showGridSpinnerSpy = spyOn(service, 'showGridSpinner');

    const facade: ContentDataFacade = TestBed.inject(ContentDataFacade);
    spyOnProperty(facade, 'allContentData$').and.returnValue(of(null));

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;

    component.firstInit = false;
    fixture.detectChanges();

    getTestScheduler().flush();
    fixture.detectChanges();

    expect(setNoDataGridTextSpy).toHaveBeenCalledWith('No results found');
    expect(isSearchingStatusSpy).toHaveBeenCalledWith(false);
    expect(showGridSpinnerSpy).toHaveBeenCalledWith(false);
  });

  it('showGridSpinner$ should be initially false', () => {
    const facade: ContentDataFacade = TestBed.inject(ContentDataFacade);
    spyOnProperty(facade, 'allContentData$').and.returnValue(of([<any>{}]));

    const service = TestBed.inject(ContentDataService);
    const showGridSpinnerSpy = spyOn(service, 'showGridSpinner');

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;

    component.firstInit = false;
    fixture.detectChanges();

    getTestScheduler().flush();
    fixture.detectChanges();

    expect(showGridSpinnerSpy).toHaveBeenCalledWith(false);
  });

  it('gridSpinner$ should be hidden when an error happened when trying to get the search results', () => {
    const facade: ContentDataFacade = TestBed.inject(ContentDataFacade);
    spyOnProperty(facade, 'allContentData$').and.returnValue(of([]));

    const service = TestBed.inject(ContentDataService);
    const showGridSpinnerSpy = spyOn(service, 'showGridSpinner');
    const setNoDataGridTextSpy = spyOn(service, 'setNoDataGridText');
    const setErrorSpy = spyOn(service, 'setError');
    spyOnProperty(service, 'error$').and.returnValue(of(<any>{ message: 'error Message' }));
    const isSearchingStatusSpy = spyOn(service, 'setIsSearchingStatus');

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(showGridSpinnerSpy).toHaveBeenCalledWith(false);
    expect(isSearchingStatusSpy).toHaveBeenCalledWith(false);
    expect(setErrorSpy).toHaveBeenCalledWith(null);
    expect(setNoDataGridTextSpy).toHaveBeenCalledWith('An error occurred with your search, please try again.');
  });

  it('gridSpinner$ should NOT be set when trying to get the search results', () => {
    const facade: ContentDataFacade = TestBed.inject(ContentDataFacade);
    spyOnProperty(facade, 'allContentData$').and.returnValue(of([<any>{}]));

    const service = TestBed.inject(ContentDataService);
    spyOnProperty(service, 'error$').and.returnValue(of(null));
    const showGridSpinnerSpy = spyOn(service, 'showGridSpinner');

    fixture = TestBed.createComponent(DataGridComponent);
    component.firstInit = true;
    fixture.detectChanges();

    expect(showGridSpinnerSpy).not.toHaveBeenCalled();
  });

  it('should NOT display null error message', () => {
    const facade: ContentDataFacade = TestBed.inject(ContentDataFacade);
    spyOnProperty(facade, 'allContentData$').and.returnValue(of([<any>{}]));

    const service = TestBed.inject(ContentDataService);
    spyOnProperty(service, 'error$').and.returnValue(of(<any>{ message: null }));
    const showGridSpinnerSpy = spyOn(service, 'showGridSpinner');
    const isSearchingStatusSpy = spyOn(service, 'setIsSearchingStatus');
    const setNoDataGridTextSpy = spyOn(service, 'setNoDataGridText');

    fixture = TestBed.createComponent(DataGridComponent);
    component.firstInit = true;
    fixture.detectChanges();

    expect(showGridSpinnerSpy).toHaveBeenCalledWith(false);
    expect(isSearchingStatusSpy).not.toHaveBeenCalled();
    expect(setNoDataGridTextSpy).not.toHaveBeenCalled();
  });

  it('showDetailsSpinner should be hidden when an error happened when trying to get item details', () => {
    const facade: ContentDataFacade = TestBed.inject(ContentDataFacade);
    spyOnProperty(facade, 'itemDetails$').and.returnValue(of(undefined));

    const service = TestBed.inject(ContentDataService);
    const showDetailsSpinnerSpy = spyOn(service, 'showDetailsSpinner');
    const showItemDetailsSpy = spyOn(service, 'showItemDetails');
    spyOnProperty(service, 'error$').and.returnValue(of(<any>{ message: 'error Message' }));

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(showItemDetailsSpy).toHaveBeenCalledWith(false);
    expect(showDetailsSpinnerSpy).toHaveBeenCalledTimes(2);
    expect(showDetailsSpinnerSpy.calls.all()[0].args[0]).toEqual(false);
    expect(showDetailsSpinnerSpy.calls.all()[1].args[0]).toEqual(false);
  });

  it('showDetailsSpinner should be hidden when no error happened when trying to get item details', () => {
    const facade: ContentDataFacade = TestBed.inject(ContentDataFacade);
    spyOnProperty(facade, 'itemDetails$').and.returnValue(of(undefined));

    const service = TestBed.inject(ContentDataService);
    const showDetailsSpinnerSpy = spyOn(service, 'showDetailsSpinner');
    const showItemDetailsSpy = spyOn(service, 'showItemDetails');
    spyOnProperty(service, 'error$').and.returnValue(of(null));

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(showItemDetailsSpy).toHaveBeenCalledWith(false);
    expect(showDetailsSpinnerSpy).toHaveBeenCalledTimes(1);
    expect(showDetailsSpinnerSpy).toHaveBeenCalledWith(false);
  });

  it('should set showRowAndColumnLines on true and isSearchingStatus, showGridSpinner on false when there are search results', () => {
    const service = TestBed.inject(ContentDataService);
    const isSearchingStatusSpy = spyOn(service, 'setIsSearchingStatus');
    const showGridSpinnerSpy = spyOn(service, 'showGridSpinner');

    const facade: ContentDataFacade = TestBed.inject(ContentDataFacade);
    spyOnProperty(facade, 'allContentData$').and.returnValue(
      of([<any>{ tsiItemCode: '12' }, <any>{ tsiItemCode: '13' }])
    );

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    component.firstInit = false;
    fixture.detectChanges();

    expect(isSearchingStatusSpy).toHaveBeenCalledWith(false);
    expect(showGridSpinnerSpy).toHaveBeenCalledWith(false);
    expect(component.showRowAndColumnLines).toBe(true);
  });

  it('onOptionChanged should call cancelLoadPaging, loadDataSourceItems for paging.pageIndex event and set showRowAndColumnLines on false when a page was not loaded', () => {
    const service = TestBed.inject(ContentDataService);
    const isSearchingStatusSpy = spyOn(service, 'setIsSearchingStatus');
    const showGridSpinnerSpy = spyOn(service, 'showGridSpinner');
    const showDetailsSpinnerSpy = spyOn(service, 'showDetailsSpinner');

    const contentDataFacade: ContentDataFacade = TestBed.inject(ContentDataFacade);
    const cancelLoadPagingSpy = spyOn(contentDataFacade, 'cancelLoadPaging');
    const cancelLoadItemDetailsSpy = spyOn(contentDataFacade, 'cancelLoadItemDetails');
    const clearSelectedIdSpy = spyOn(contentDataFacade, 'clearSelectedId');
    const loadDataSourceItemsSpy = spyOn(contentDataFacade, 'loadDataSourceItems');

    const firstPage = [
      <any>{ tsiItemCode: '11' },
      <any>{ tsiItemCode: '12' },
      <any>{ tsiItemCode: '13' },
      <any>{ tsiItemCode: '14' },
      <any>{ tsiItemCode: '15' },
    ];
    const secondPage = [<any>{ tsiItemCode: '16' }];
    spyOnProperty(contentDataFacade, 'allContentData$').and.returnValue(of([...firstPage, ...secondPage]));

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    component.firstInit = false;
    fixture.detectChanges();

    component.onOptionChanged({ fullName: 'paging.pageIndex', value: 1 });

    expect(cancelLoadPagingSpy).toHaveBeenCalled();
    expect(cancelLoadItemDetailsSpy).toHaveBeenCalled();
    expect(clearSelectedIdSpy).toHaveBeenCalled();
    expect(loadDataSourceItemsSpy).toHaveBeenCalledWith(secondPage);
    expect(isSearchingStatusSpy).toHaveBeenCalledWith(true);
    expect(showGridSpinnerSpy).toHaveBeenCalledWith(true);
    expect(showDetailsSpinnerSpy).toHaveBeenCalledWith(false);
    expect(component.showRowAndColumnLines).toBe(false);
  });

  it('onOptionChanged should call cancelLoadPaging and should not call loadDataSourceItems for paging.pageIndex event when a page was already loaded', () => {
    const contentDataFacade: ContentDataFacade = TestBed.inject(ContentDataFacade);
    const cancelLoadPagingSpy = spyOn(contentDataFacade, 'cancelLoadPaging');
    const cancelLoadItemDetailsSpy = spyOn(contentDataFacade, 'cancelLoadItemDetails');
    const clearSelectedIdSpy = spyOn(contentDataFacade, 'clearSelectedId');
    const loadDataSourceItemsSpy = spyOn(contentDataFacade, 'loadDataSourceItems');

    const service = TestBed.inject(ContentDataService);
    const showDetailsSpinnerSpy = spyOn(service, 'showDetailsSpinner');

    const firstPage = [
      <any>{ tsiItemCode: '11', catalogueNumber: 'a1' },
      <any>{ tsiItemCode: '12', catalogueNumber: 'a2' },
      <any>{ tsiItemCode: '13', catalogueNumber: 'a3' },
      <any>{ tsiItemCode: '14', catalogueNumber: 'a4' },
      <any>{ tsiItemCode: '15', catalogueNumber: 'a5' },
    ];
    const secondPage = [<any>{ tsiItemCode: '16', catalogueNumber: 'a6' }];
    spyOnProperty(contentDataFacade, 'allContentData$').and.returnValue(of([...firstPage, ...secondPage]));

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    component.firstInit = false;
    fixture.detectChanges();

    component.onOptionChanged({ fullName: 'paging.pageIndex', value: 1 });

    expect(cancelLoadPagingSpy).toHaveBeenCalledTimes(1);
    expect(cancelLoadItemDetailsSpy).toHaveBeenCalled();
    expect(clearSelectedIdSpy).toHaveBeenCalled();
    expect(loadDataSourceItemsSpy).toHaveBeenCalledTimes(0);
    expect(showDetailsSpinnerSpy).toHaveBeenCalledWith(false);
  });

  it('onOptionChanged should only deselect rows when there is not EU content', () => {
    const stateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'isEUContent$').and.returnValue(of(false));
    const contentDataFacade: ContentDataFacade = TestBed.inject(ContentDataFacade);
    const loadDataSourceItemsSpy = spyOn(contentDataFacade, 'loadDataSourceItems');

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    component.firstInit = false;
    fixture.detectChanges();

    component.onOptionChanged({ fullName: 'paging.pageIndex', value: 1 });

    expect(loadDataSourceItemsSpy).not.toHaveBeenCalled();
  });

  it('should disable filter, search and sorting on datagrid when there is a UK/CH license', () => {
    expect(component.enableHeaderFilterAndSearch).toEqual(false);
    expect(component.sortingMode).toEqual('none');
  });

  it('should set isPageChanged on false and pageIndex to 0 when isPageResetOnSearch$ emits true and there is a UK/CH license', () => {
    const service = TestBed.inject(ContentDataService);
    spyOnProperty(service, 'isPageResetOnSearch$').and.returnValue(of(true));

    const stateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'isEUContent$').and.returnValue(of(true));

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    component.dataGrid = <any>{ instance: { pageIndex() {} } };
    component.isPageChanged = true;
    const pageIndexSpy = spyOn(component.dataGrid.instance, 'pageIndex');

    fixture.detectChanges();

    expect(pageIndexSpy).toHaveBeenCalledWith(0);
    expect(component.isPageChanged).toEqual(false);
  });

  it('should not set isPageChanged on false and pageIndex to 0 when isPageResetOnSearch$ emits false and there is a UK/CH license', () => {
    const service = TestBed.inject(ContentDataService);
    spyOnProperty(service, 'isPageResetOnSearch$').and.returnValue(of(false));

    const stateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'isEUContent$').and.returnValue(of(true));

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    component.dataGrid = <any>{ instance: { pageIndex() {} } };
    component.isPageChanged = true;
    const pageIndexSpy = spyOn(component.dataGrid.instance, 'pageIndex');

    fixture.detectChanges();

    expect(pageIndexSpy).not.toHaveBeenCalled();
    expect(component.isPageChanged).toEqual(true);
  });

  it('should not set isPageChanged on false and pageIndex to 0 when isPageResetOnSearch$ emits true and there is no UK/CH license', () => {
    const service = TestBed.inject(ContentDataService);
    spyOnProperty(service, 'isPageResetOnSearch$').and.returnValue(of(true));

    const stateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'isEUContent$').and.returnValue(of(false));

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    component.dataGrid = <any>{ instance: { pageIndex() {} } };
    component.isPageChanged = true;
    const pageIndexSpy = spyOn(component.dataGrid.instance, 'pageIndex');

    fixture.detectChanges();

    expect(pageIndexSpy).not.toHaveBeenCalled();
    expect(component.isPageChanged).toEqual(true);
  });

  it('should set isAlive on false and emit false on resetPageOnSearch when ngOnDestroy is called', () => {
    const service = TestBed.inject(ContentDataService);
    const resetPageOnSearchSpy = spyOn(service, 'resetPageOnSearch');

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.ngOnDestroy();

    expect(component.isAlive).toEqual(false);
    expect(resetPageOnSearchSpy).toHaveBeenCalledWith(false);
  });
});
