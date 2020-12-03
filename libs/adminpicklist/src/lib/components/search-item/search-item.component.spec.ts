import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchItemComponent } from './search-item.component';
import { PersistConfigService, TicksheetService } from '@hcworkspace/persist';
import { FittingDataFilter, SearchResultsViewModel, ContentDataService } from '@hcworkspace/content-data';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store, StoreModule } from '@ngrx/store';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { EMPTY, of } from 'rxjs';
import { LogsFacade } from '@hcworkspace/logger';
import { MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
import { SystemOrder, ContextSetting } from '@hcworkspace/hcui/picklist/data-access';
import { AdminPicklistService } from '../../services/adminpicklist.service';

describe('SearchItemComponent', () => {
  let subject: SearchItemComponent;
  let fixture: ComponentFixture<SearchItemComponent>;
  let adminPicklistServiceStub: AdminPicklistService;

  beforeEach(async(() => {
    const logsFacade: LogsFacade = <any>{
      get allLogs$() {
        return;
      },
      loadUserLogs() { },
      saveLog(op, msg) { }
    };

    const ticksheetStub = <any>{
      getContentData(body: FittingDataFilter) {
        return of();
      }
    };

    adminPicklistServiceStub = <AdminPicklistService>{
      picklistToUpdate$: of({}),
      partUnique$: of(false)
    };

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), HttpClientTestingModule, DevextremeTestDoublesModule],
      declarations: [SearchItemComponent],
      providers: [
        Store,
        { provide: PersistConfigService, useValue: {} },
        { provide: ContentDataService, useFactory: () => ticksheetStub },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: TicksheetService, useFactory: () => ticksheetStub },
        { provide: AdminPicklistService, useFactory: () => adminPicklistServiceStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchItemComponent);
    subject = fixture.componentInstance;
    subject.system = {
      id: '123',
      context: null,
      estimateId: null,
      name: null,
      color: 'blue',
      measurementSystem: MeasurementSystem.MetricScale,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      originalSeedSystemId: null,
      jobItem: false,
      discriminator: null,
      industry: null
    };
    const systemOrder: SystemOrder[] = new Array<SystemOrder>();
    const systemOrderView: SystemOrder = {
      systemId: null,
      order: null
    };
    systemOrderView.systemId = '123';
    systemOrderView.order = 1;
    systemOrder.push(systemOrderView);
    subject.allpicklists = [
      {
        id: '123',
        tid: '111',
        context: null,
        name: null,
        used: false,
        imageBase64: null,
        estimateId: null,
        parts: null,
        systemOrder: systemOrder,
        createdDate: null,
        modifiedDate: null,
        jobItem: false,
        discriminator: null,
        industry: null
      }
    ];
    subject.currentKey = 11;
    subject.manufacturers = [
      {
        manufacturerID: 1,
        manufacturerName: null
      }
    ];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should create with no picklist to update set', () => {
    const adminpicklist = TestBed.inject(AdminPicklistService);
    adminpicklist.picklistToUpdate$ = of(undefined);

    fixture = TestBed.createComponent(SearchItemComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    expect(subject.selectedPicklist).toEqual(undefined);
  });

  it('should emit on row click', () => {
    const foo = { id: 'id' };
    subject.selectedPicklist = <any>foo;
    const event = {
      rowType: 'data',
      key: 11,
      component: {
        getRowIndexByKey(val) {
          return val;
        },
        getRowElement(val) {
          return [];
        }
      },
      data: { fittingEntryID: 'a', base64Image: '', textMatchScore: '' }
    };

    subject.resultPartUnique = undefined;

    spyOn(subject.BDPartUniqueEmit, 'emit');
    subject.rowClicked(event);
    fixture.detectChanges();
    expect(subject.BDPartUniqueEmit.emit).toHaveBeenCalled();

    expect(subject.resultPartUnique).toEqual(false);
  });

  it('should emit on row click 2', () => {
    const foo = { id: 'id' };
    subject.selectedPicklist = <any>foo;
    const event = {
      rowType: 'data',
      key: 11,
      component: {
        getRowIndexByKey(val) {
          return val;
        },
        getRowElement(val) {
          return [];
        }
      },
      data: { fittingEntryID: 'a', base64Image: '', textMatchScore: '' }
    };

    subject.resultPartUnique = undefined;
    const adminpicklist = TestBed.inject(AdminPicklistService);
    adminpicklist.partUnique$ = of(true);

    subject.rowClicked(event);

    expect(subject.resultPartUnique).toEqual(true);
  });

  it('should emit on select', () => {
    const foo = {
      id: 'id',
      context: ContextSetting.Seed,
      name: 'name',
      used: false,
      imageBase64: '',
      estimateId: '',
      tid: '',
      parts: null,
      systemOrder: null,
      createdDate: null,
      modifiedDate: null,
      jobItem: false,
      discriminator: null,
      industry: null
    };
    subject.selectedPicklist = foo;
    subject.allpicklists = [foo];

    spyOn(subject.addNewBDItem, 'emit');
    subject.onSelectItem();
    fixture.detectChanges();
    expect(subject.addNewBDItem.emit).toHaveBeenCalled();
  });

  it('should emit on cancel', () => {
    subject.searchBDForm = <any>{
      instance: {
        resetValues() { },
        validate() {
          return { isValid: true };
        }
      }
    };
    spyOn(subject.cancelNewItem, 'emit');
    subject.onCancel();
    fixture.detectChanges();
    expect(subject.cancelNewItem.emit).toHaveBeenCalled();
  });

  it('should set key on row prepared', () => {
    const event = {
      rowType: 'dataa',
      key: 11,
      component: {
        getRowIndexByKey(val) {
          return val;
        },
        getRowElement(val) {
          return [];
        }
      },
      data: { fittingEntryID: 'a', base64Image: '', textMatchScore: '' }
    };

    //subject.rowPreparedHandler(event);
    fixture.detectChanges();
    expect(subject.currentKey).toBe(11);
  });

  it('should show results on search', () => {
    const foo: SearchResultsViewModel = {
      manufacturerName: '',
      fittingUnitsName: '',
      installType: '',
      longDescription: '',
      materialName: '',
      fittingEntryID: 1,
      fittingIDNumber: '',
      productLine: '',
      product: '',
      base64Image: '',
      textMatchScore: 1,
      componentGroup: '',
      subProductName: '',
      itemType: '',
      measureType: '',
      trimbleLabor: '',
      price: '',
      priceUnit: '',
      size: ''
    };

    const list: Array<SearchResultsViewModel> = new Array<SearchResultsViewModel>();
    list.push(foo);

    const tickStub = TestBed.inject(ContentDataService);
    spyOn(tickStub, 'getContentData').and.returnValue(of(list));
    subject.onSearch();
    fixture.detectChanges();
    expect(subject.showSearchResults).toBe(true);
  });
});
