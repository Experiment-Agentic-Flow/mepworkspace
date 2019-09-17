import { DxDataGridComponent, DxDataGridModule } from 'devextreme-angular';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DataGridComponent } from './data-grid.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TicksheetService } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { ContentDataFacade } from '../../+state/content-data.facade';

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
      return;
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
      declarations: [DataGridComponent],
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
    fixture.detectChanges();

    component.rowClicked({ data: { fittingEntryID: ID } });

    expect(component.itemDetailsEvent.emit).toHaveBeenCalledWith(itemDetails);
    expect(contentDataFacade.selectRowItem).toHaveBeenCalledWith(ID);
  });
});
