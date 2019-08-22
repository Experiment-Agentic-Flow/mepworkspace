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

  const contentDataFacade: ContentDataFacade = <any>{
    get loaded$(){return;},
    get allContentData$(){return;},
    get selectedContentData$(){return;},
    get selectedContentId$(){return;},
    loadAll(contentData){},
    selectRowItem(item){},
    onAddNewBDItem(item){}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, DevextremeTestDoublesModule],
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

  // it('should enable button on row click', () => {
  //   component.rowClicked( { 'data': {'fittingEntryID': 'foo'}  });
  //   expect(component.btnSelectItem.disabled).toBe(false);
  // });
});
