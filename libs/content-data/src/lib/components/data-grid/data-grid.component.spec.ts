import { DxDataGridModule } from 'devextreme-angular';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DataGridComponent } from './data-grid.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { BusyDirective } from 'libs/utils-common/src/lib/directives/busy.directive';
import { ContentDataService } from '../../services/content-data.service';

describe('DataGridComponent', () => {
  let component: DataGridComponent;
  let fixture: ComponentFixture<DataGridComponent>;

  const contentDataServiceStub: ContentDataService = <any>{
    showItemDetails: () => {},
    showDetailsSpinner: () => {},
    setNoDataDetailsText: () => {},
    showGridSpinner: () => {},
    setNoDataGridText: () => {}
  };
  let contentDataFacade: ContentDataFacade;
  contentDataFacade = <any>{
    get loaded$() {
      return;
    },
    get allContentData$() {
      return of([]);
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
    clearContentData() {}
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
    const noDataDetailsTextSpy = spyOn(service, 'setNoDataDetailsText');
    const showItemDetailsSpy = spyOn(service, 'showItemDetails');

    component.rowClicked({ data: { tsiItemCode: ID } });
    
    expect(detailsSpinnerSpy).toHaveBeenCalledWith(true);
    expect(noDataDetailsTextSpy).toHaveBeenCalledWith('');
    expect(showItemDetailsSpy).toHaveBeenCalledWith(false);
  });

  it('should display text "No results found" when results.length = 0', () => {
    const service = TestBed.get(ContentDataService);
    const setNoDataGridTextSpy = spyOn(service, 'setNoDataGridText');
    
    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(setNoDataGridTextSpy).toHaveBeenCalledWith('No results found');
  });

  it('showGridSpinner$ should be initially false', () => {
    const facade: ContentDataFacade = TestBed.get(ContentDataFacade);
    spyOnProperty(facade, 'allContentData$').and.returnValue(of([<any>{}]));

    const service = TestBed.get(ContentDataService);
    const showGridSpinnerSpy = spyOn(service, 'showGridSpinner');

    fixture = TestBed.createComponent(DataGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    
    expect(showGridSpinnerSpy).toHaveBeenCalledWith(false);
  });
});
