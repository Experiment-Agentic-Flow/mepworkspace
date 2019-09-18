import { DxDataGridComponent, DxDataGridModule } from 'devextreme-angular';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DataGridComponent } from './data-grid.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TicksheetService } from '@hcworkspace/persist';
import { of, Observable } from 'rxjs';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { BusyDirective } from 'libs/utils-common/src/lib/directives/busy.directive';

describe('DataGridComponent', () => {
  let component: DataGridComponent;
  let fixture: ComponentFixture<DataGridComponent>;

  const ticksheetService: TicksheetService = <any>{
    get onItemToSearch() {
      return of();
    },
    searchBuildingData() {
      return of();
    }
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
        { provide: TicksheetService, useFactory: () => ticksheetService },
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

  it('should call contentDataFacade selectRowItem action with the selected row ID and emit an itemDetailsEvent event with itemDetails', () => {
    const ID = '1234myId';
    const itemDetails = <any>{ tSIItemCode: '1234', manufacturerName: 'manufacturerName' };

    spyOn(contentDataFacade, 'selectRowItem');
    spyOnProperty(contentDataFacade, 'itemDetails$').and.returnValue(of(itemDetails));
    spyOn(component.itemDetailsEvent, 'emit');
    spyOn(component.displayDetailsSpinner$, 'emit');
    spyOn(component.noDataDetailsText$, 'emit');

    fixture.detectChanges();   
  
    component.rowClicked({ data: { fittingEntryID: ID } });

    expect(component.itemDetailsEvent.emit).toHaveBeenCalledWith(itemDetails);
    expect(contentDataFacade.selectRowItem).toHaveBeenCalledWith(ID);
  });

  it('should emit true on displayDetailsSpinner$ when tsiItemCode is defined', () => {
    const ID = '1234myId';

    spyOn(component.displayDetailsSpinner$, 'emit');

    component.rowClicked({ data: { tsiItemCode: ID } });

    expect(component.displayDetailsSpinner$.emit).toHaveBeenCalledWith(true);
  });

  it('should emit "" on noDataDetailsText$ when tsiItemCode is defined', () => {
    const ID = '1234myId';

    spyOn(component.noDataDetailsText$, 'emit');

    component.rowClicked({ data: { tsiItemCode: ID } });

    expect(component.noDataDetailsText$.emit).toHaveBeenCalledWith('');
  });

  it('should display text "No results found" when results.length = 0', () => {
    let emits = [];
    component.noDataGridText$.subscribe(text => emits.push(text));

    expect(emits[0]).toEqual('No results found');
  });

  it('displayGridSpinner$ should be initially false', () => {
    const facade: ContentDataFacade = TestBed.get(ContentDataFacade);

    spyOnProperty(facade, 'allContentData$').and.returnValue(of([<any>{}]));

    let emits = [];
    component.displayGridSpinner$.subscribe(state => emits.push(state));

    expect(emits[0]).toEqual(false);
  });
});
