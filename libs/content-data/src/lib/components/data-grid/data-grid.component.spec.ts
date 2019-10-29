import { DxDataGridModule } from 'devextreme-angular';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DataGridComponent } from './data-grid.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { BusyDirective } from 'libs/utils-common/src/lib/directives/busy.directive';
import { ContentDataService } from '../../services/content-data.service';
import { hot, getTestScheduler } from 'jasmine-marbles';

describe('DataGridComponent', () => {
  let component: DataGridComponent;
  let fixture: ComponentFixture<DataGridComponent>;

  const contentDataServiceStub: ContentDataService = <any>{
    showItemDetails: () => {},
    showDetailsSpinner: () => {},
    showGridSpinner: () => {},
    setNoDataGridText: () => {},
    setError: () => {},
    get error$() {
      return of();
    },
    getDataSource: () => {}
  };
  let contentDataFacade: ContentDataFacade;
  contentDataFacade = <any>{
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
      return;
    },
    loadAll() {},
    selectRowItem: function() {},
    onAddNewBDItem() {},
    loadGridColumns() {},
    clearContentData() {},
    setIsSearchingStatus() {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, DxDataGridModule],
      declarations: [DataGridComponent, BusyDirective],
      providers: [
        { provide: ContentDataService, useFactory: () => contentDataServiceStub },
        { provide: ContentDataFacade, useFactory: () => contentDataFacade }
      ]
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

  it('should call contentDataFacade selectRowItem and emit itemDetails in itemDetailsEvent', () => {
    const ID = '1234myId';
    const itemDetails = <any>{ tSIItemCode: '1234', manufacturerName: 'manufacturerName' };

    spyOn(contentDataFacade, 'selectRowItem');
    spyOnProperty(contentDataFacade, 'itemDetails$').and.returnValue(of(itemDetails));
    spyOn(component.itemDetailsEvent, 'emit');

    const service = TestBed.get(ContentDataService);
    const detailsSpinnerSpy = spyOn(service, 'showDetailsSpinner');
    const showItemDetailsSpy = spyOn(service, 'showItemDetails');

    fixture.detectChanges();

    component.rowClicked({ data: { fittingEntryID: ID } });

    expect(contentDataFacade.selectRowItem).toHaveBeenCalledWith(ID);
    expect(component.itemDetailsEvent.emit).toHaveBeenCalledWith(itemDetails);

    expect(detailsSpinnerSpy).toHaveBeenCalledWith(false);
    expect(showItemDetailsSpy).toHaveBeenCalledWith(true);
  });

  it('should showDetailsSpinner, hide item details and details text when tsiItemCode is defined', () => {
    const ID = '1234myId';

    const itemDetails = <any>{ tSIItemCode: '1234', manufacturerName: 'manufacturerName' };
    spyOnProperty(contentDataFacade, 'itemDetails$').and.returnValue(of(itemDetails));

    const service = TestBed.get(ContentDataService);
    const detailsSpinnerSpy = spyOn(service, 'showDetailsSpinner');
    const showItemDetailsSpy = spyOn(service, 'showItemDetails');

    component.rowClicked({ data: { tsiItemCode: ID } });

    expect(detailsSpinnerSpy).toHaveBeenCalledWith(true);
    expect(showItemDetailsSpy).toHaveBeenCalledWith(false);
  });

  it('should set itemDetails, showItemDetails and spinner when results are defined', () => {
    const itemDetails = <any>{ tSIItemCode: '1234', manufacturerName: 'manufacturerName' };
    spyOnProperty(contentDataFacade, 'itemDetails$').and.returnValue(of(itemDetails));

    const service = TestBed.get(ContentDataService);
    const detailsSpinnerSpy = spyOn(service, 'showDetailsSpinner');
    const showItemDetailsSpy = spyOn(service, 'showItemDetails');
    spyOn(component.itemDetailsEvent, 'emit');

    component.rowClicked({ data: { tsiItemCode: 'id' } });

    expect(showItemDetailsSpy).toHaveBeenCalledTimes(2);
    expect(showItemDetailsSpy.calls.all()[0].args[0]).toEqual(false);
    expect(showItemDetailsSpy.calls.all()[1].args[0]).toEqual(true);

    expect(detailsSpinnerSpy).toHaveBeenCalledTimes(2);
    expect(detailsSpinnerSpy.calls.all()[0].args[0]).toEqual(true);
    expect(detailsSpinnerSpy.calls.all()[1].args[0]).toEqual(false);

    expect(component.itemDetailsEvent.emit).toHaveBeenCalledWith(itemDetails);
  });

  it('should NOT set itemDetails and NOT show spinner when results are undefined', () => {
    spyOnProperty(contentDataFacade, 'itemDetails$').and.returnValue(of(undefined));

    const service = TestBed.get(ContentDataService);
    const detailsSpinnerSpy = spyOn(service, 'showDetailsSpinner');
    const showItemDetailsSpy = spyOn(service, 'showItemDetails');
    spyOn(component.itemDetailsEvent, 'emit');

    component.rowClicked({ data: { tsiItemCode: '123' } });

    expect(showItemDetailsSpy).toHaveBeenCalledTimes(2);
    expect(showItemDetailsSpy.calls.all()[0].args[0]).toEqual(false);
    expect(showItemDetailsSpy.calls.all()[1].args[0]).toEqual(false);

    expect(detailsSpinnerSpy).toHaveBeenCalledTimes(2);
    expect(detailsSpinnerSpy.calls.all()[0].args[0]).toEqual(true);
    expect(detailsSpinnerSpy.calls.all()[1].args[0]).toEqual(false);

    expect(component.itemDetailsEvent.emit).not.toHaveBeenCalled();
  });

  it('should NOT set itemDetails and NOT show spinner when results are null', () => {
    spyOnProperty(contentDataFacade, 'itemDetails$').and.returnValue(of(null));

    const service = TestBed.get(ContentDataService);
    const detailsSpinnerSpy = spyOn(service, 'showDetailsSpinner');
    const showItemDetailsSpy = spyOn(service, 'showItemDetails');
    spyOn(component.itemDetailsEvent, 'emit');

    component.rowClicked({ data: { tsiItemCode: '123' } });

    expect(showItemDetailsSpy).toHaveBeenCalledTimes(2);
    expect(showItemDetailsSpy.calls.all()[0].args[0]).toEqual(false);
    expect(showItemDetailsSpy.calls.all()[1].args[0]).toEqual(false);

    expect(detailsSpinnerSpy).toHaveBeenCalledTimes(2);
    expect(detailsSpinnerSpy.calls.all()[0].args[0]).toEqual(true);
    expect(detailsSpinnerSpy.calls.all()[1].args[0]).toEqual(false);

    expect(component.itemDetailsEvent.emit).not.toHaveBeenCalled();
  });

  it('should display text "No results found" when results.length = 0', () => {
    const service = TestBed.get(ContentDataService);
    const setNoDataGridTextSpy = spyOn(service, 'setNoDataGridText');

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    component.dataGrid = <any>{
      instance: {
        pageIndex: jasmine.createSpy('pageIndex')
      }
    };
    component.firstInit = false;
    fixture.detectChanges();

    getTestScheduler().flush();
    fixture.detectChanges();

    expect(setNoDataGridTextSpy).toHaveBeenCalledWith('No results found');
    expect(component.dataGrid.instance.pageIndex).toHaveBeenCalledWith(0);
  });

  it('should display text "No results found" when results == null', () => {
    const service = TestBed.get(ContentDataService);
    const setNoDataGridTextSpy = spyOn(service, 'setNoDataGridText');

    const facade: ContentDataFacade = TestBed.get(ContentDataFacade);
    spyOnProperty(facade, 'allContentData$').and.returnValue(of(null));

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    component.dataGrid = <any>{
      instance: {
        pageIndex: jasmine.createSpy('pageIndex')
      }
    };
    component.firstInit = false;
    fixture.detectChanges();

    getTestScheduler().flush();
    fixture.detectChanges();

    expect(setNoDataGridTextSpy).toHaveBeenCalledWith('No results found');
    expect(component.dataGrid.instance.pageIndex).toHaveBeenCalledWith(0);
  });

  it('showGridSpinner$ should be initially false', () => {
    const facade: ContentDataFacade = TestBed.get(ContentDataFacade);
    spyOnProperty(facade, 'allContentData$').and.returnValue(of([<any>{}]));

    const service = TestBed.get(ContentDataService);
    const showGridSpinnerSpy = spyOn(service, 'showGridSpinner');

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    component.dataGrid = <any>{
      instance: {
        pageIndex: jasmine.createSpy('pageIndex')
      }
    };
    component.firstInit = false;
    fixture.detectChanges();

    getTestScheduler().flush();
    fixture.detectChanges();

    expect(showGridSpinnerSpy).toHaveBeenCalledWith(false);
    expect(component.dataGrid.instance.pageIndex).toHaveBeenCalledWith(0);
  });

  it('gridSpinner$ should be hidden when an error happened when trying to get the search results', () => {
    const facade: ContentDataFacade = TestBed.get(ContentDataFacade);
    spyOnProperty(facade, 'allContentData$').and.returnValue(of([]));
    const isSearchingStatusSpy = spyOn(facade, 'setIsSearchingStatus');

    const service = TestBed.get(ContentDataService);
    const showGridSpinnerSpy = spyOn(service, 'showGridSpinner');
    const setNoDataGridTextSpy = spyOn(service, 'setNoDataGridText');
    const setErrorSpy = spyOn(service, 'setError');
    spyOnProperty(service, 'error$').and.returnValue(of(<any>{ message: 'error Message' }));

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(showGridSpinnerSpy).toHaveBeenCalledWith(false);
    expect(isSearchingStatusSpy).toHaveBeenCalledWith(false);
    expect(setErrorSpy).toHaveBeenCalledWith(null);
    expect(setNoDataGridTextSpy).toHaveBeenCalledWith('An error occurred with your search, please try again.');
  });

  it('showDetailsSpinner should be hidden when an error happened when trying to get item details', () => {
    const facade: ContentDataFacade = TestBed.get(ContentDataFacade);
    spyOnProperty(facade, 'itemDetails$').and.returnValue(of(<any>{}));

    const service = TestBed.get(ContentDataService);
    const showDetailsSpinnerSpy = spyOn(service, 'showDetailsSpinner');
    const setErrorSpy = spyOn(service, 'setError');

    spyOnProperty(service, 'error$').and.returnValue(of(<any>{ message: 'error Message' }));
    spyOn(component.itemDetailsEvent, 'emit');

    component.rowClicked({ data: { tsiItemCode: 'id' } });

    expect(setErrorSpy).toHaveBeenCalledWith(null);
    expect(showDetailsSpinnerSpy).toHaveBeenCalledTimes(3);
    expect(showDetailsSpinnerSpy.calls.all()[0].args[0]).toEqual(true);
    expect(showDetailsSpinnerSpy.calls.all()[1].args[0]).toEqual(false);
    expect(showDetailsSpinnerSpy.calls.all()[2].args[0]).toEqual(false);
  });

  it('should getDataSource when there are search results', () => {
    const facade: ContentDataFacade = TestBed.get(ContentDataFacade);
    spyOnProperty(facade, 'allContentData$').and.returnValue(of([<any>{tsiItemCode: '12'}, <any>{tsiItemCode: '13'}]));

    const service = TestBed.get(ContentDataService);
    const getDataSourceSpy = spyOn(service, 'getDataSource');

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    component.dataGrid = <any>{
      instance: {
        pageIndex: jasmine.createSpy('pageIndex')
      }
    };
    component.firstInit = false;
    fixture.detectChanges();

    expect(getDataSourceSpy).toHaveBeenCalledWith([<any>{tsiItemCode: '12'}, <any>{tsiItemCode: '13'}]);
    expect(component.dataGrid.instance.pageIndex).toHaveBeenCalledWith(0);
  });
});
