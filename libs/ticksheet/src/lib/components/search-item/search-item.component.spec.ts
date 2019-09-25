import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SearchItemComponent } from './search-item.component';
import { PersistConfigService, TicksheetService, } from '@hcworkspace/persist';
import { SearchResultsViewModel, ContentDataService } from '@hcworkspace/content-data';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { LogsFacade } from '@hcworkspace/logger';

describe('SearchItemComponent', () => {
  let component: SearchItemComponent;
  let fixture: ComponentFixture<SearchItemComponent>;

  class ResultsStub implements SearchResultsViewModel {
    manufacturerName: string;
    fittingUnitsName: string;
    installType: string;
    longDescription: string;
    materialName: string;
    fittingEntryID: number;
    fittingIDNumber: string;
    productLine: string;
    product: string;
    base64Image: string;
    textMatchScore: number;
    componentGroup: string;
    subProductName: string;
  }

  const ticksheetService: ContentDataService = <any> {
    get searchItemStatus$() {return of (false);},
    get onItemToSearch$() {return of('hi');},
    getContentData() {return of([ new ResultsStub()]  )  }
  };

  beforeEach(async(() => {

    const logsFacade: LogsFacade = <any> {
      get allLogs$() {return;},
      loadUserLogs() {},
      saveLog(op, msg) {}
    }

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        DevextremeTestDoublesModule
      ],
      declarations: [ SearchItemComponent ],
      providers: [
        { provide: ContentDataService, useFactory: () => ticksheetService},
        { provide: TicksheetService, useFactory: () => ticksheetService},
        { provide: LogsFacade, useFactory: () => logsFacade},
        { provide: PersistConfigService, useValue: {} }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit on cancel', () => {
    const spy = spyOn(component.cancelNewItem, 'emit');
    component.onCancel();
    expect(spy).toHaveBeenCalled();

  });

  it('should emit on select', () => {
    const spy = spyOn(component.addNewBDItem, 'emit');
    component.onSelectItem();
    expect(spy).toHaveBeenCalled();
  });

  it('should enable button on row click', () => {
    component.rowClicked( { 'data': {'fittingEntryID': 'foo'}  });
    expect(component.btnSelectItem.disabled).toBe(false);
  });

  it('it should emit on create job item', () => {
    const spy = spyOn(component.createJobItem, 'emit');
    component.onCreateJobItem();
    expect(spy).toHaveBeenCalled();
  });

  it('should set showSearchResults', () => {
    component.onSearch();
    expect(component.showSearchResults).toBe(true);
  });

  it('should reset form', () => {
    component.searchForm = <any>{ instance: { resetValues() {}, validate() {return {isValid:true}} } };
    const spy = spyOn(component.searchForm.instance, 'resetValues');
    component.resetForm();
    expect(spy).toHaveBeenCalled();
  });

});
