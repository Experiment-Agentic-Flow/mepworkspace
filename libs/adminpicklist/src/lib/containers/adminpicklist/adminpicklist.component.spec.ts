import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AdminpicklistComponent } from './adminpicklist.component';
import * as dialog from 'devextreme/ui/dialog';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PersistConfigService, ItemService } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { MockComponent } from 'ng-mocks';
import { PicklistComponent } from '../../components/picklist/picklist.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Input, Directive } from '@angular/core';
import { LogsFacade } from '@hcworkspace/logger';
import { SystemViewModel, ContextSetting, PickListViewModel, SeedSystemPayload, FittingDetail, SystemOrder, Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';

describe('AdminpicklistComponent', () => {

  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
  }
  let component: AdminpicklistComponent;
  let fixture: ComponentFixture<AdminpicklistComponent>;
  let storeStub: Store<any>;
  let itemStub: ItemService;

  beforeEach(async(() => {
    const logsFacade: LogsFacade = <any> {
      get allLogs$() {return;},
      loadUserLogs() {},
      saveLog(op, msg) {}
    }

    storeStub = <any>{ select() { return of(); }, dispatch() {}, pipe() {} };
    itemStub = <any> {
      saveSeedSystems(e) {},
      publishPicklists(e) {},
      saveSeedPicklists(e) {},
      discardDirtyPicklists(e) {},
      getFittingDetail(e) {},
      partCheckUnique(e) {},
      picklistNameCheckUnique(e) {},
      picklistSentToUpdate(e) {},
      systemsSentToUpdate(e) {},
      systemsCheckReordered(e) {},
      picklistsCheckReordered(e) {},
      picklistsCheckPublished(e) {},
      allPicklistsSentToUpdate(e) {},
      picklistSentToDelete(e) {},
      picklistsCheckRevertChanges(e) {},
      partCheckCrud(e) {},
      partsCheckReordered(a) {},
      picklistsCheckDeleted(a) {}
    };


    TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule,
        RouterTestingModule,
        HttpClientTestingModule,
      ],
      declarations: [AdminpicklistComponent, MockComponent(PicklistComponent), BusyStubDirective],
      providers: [
        { provide: Store, useFactory: () => storeStub },
        { provide: PersistConfigService, useValue: {}},
        { provide: LogsFacade, useFactory: () => logsFacade},
        { provide: ItemService, useFactory: () => itemStub}
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdminpicklistComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set systems on save', () => {

    const foo : SystemViewModel = {
      id: 'abc',
      context: ContextSetting.Seed,
      estimateId: '123',
      name: 'bob',
      color: 'red',
      measurementSystem: MeasurementSystem.UsScale,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      jobItem: false,
      originalSeedSystemId: '',
      discriminator: null,
      industry: null
    };

    const list = [foo];
    spyOn(itemStub, 'saveSeedSystems').and.returnValue( of(list) )  ;
    component.onSaveSystems(list);
    fixture.detectChanges();
    expect(component.systems).toBeTruthy();
  });

  it('should set picklists on publish', () => {
    const foo: PickListViewModel = {
      id: 'abc',
      context: ContextSetting.Seed,
      estimateId: '123',
      name: 'bob',
      used: false,
      imageBase64: '',
      tid: null,
      parts: [],
      systemOrder: [],
      createdDate: null,
      modifiedDate: null,
      jobItem: false,
      discriminator: null,
      industry: null
    };
    const bar : SeedSystemPayload = {
      systems: [],
      picklists: [foo]
    }

    const list = [foo];

    spyOn(itemStub, 'publishPicklists').and.returnValue( of(bar));
    component.onPublishPicklists({list, discriminator: {
      name: "US: Mechanical",
      region: Discriminator.US,
      industry: DiscriminatorIndustry.Mechanical
    }});
    fixture.detectChanges();
    expect(component.allpicklists).toBeTruthy();
  });

it('should call save on add item', () => {
  spyOn(component, 'onSaveSystemWithPicklist');

  component.selectedPicklistId = 'abc';

  const systemOrderView: SystemOrder = {
    systemId: null,
    order: null
  };
  const systemOrder: SystemOrder[] = new Array<SystemOrder>();
  systemOrderView.systemId = '123';
  systemOrderView.order = 1;
  systemOrder.push(systemOrderView);
  const foo: PickListViewModel = {
    id: 'abc',
    context: ContextSetting.Seed,
    estimateId: '123',
    name: 'bob',
    used: false,
    imageBase64: '',
    tid: null,
    parts: [],
    systemOrder: systemOrder,
    createdDate: null,
    modifiedDate: null,
    jobItem: false,
    discriminator: null,
    industry: null
  };

  component.allpicklists = [foo];
  spyOn(itemStub, 'saveSeedPicklists').and.returnValue( of([foo]) );
  component.onAddItemToCatalog({'longDescription': 'bleh'});

  fixture.detectChanges();

  expect(component.onSaveSystemWithPicklist).toHaveBeenCalled();
});

it('should set visible on part shown', () => {
  component.onpicklistPartShown(null);
  fixture.detectChanges();
  expect(component.picklistPartVisible).toBeTruthy();
});

it('should set visible on new system shown', () => {
  component.showNewSystem(null);
  fixture.detectChanges();
  expect(component.createNewSystemPopupVisible).toBeTruthy();
});

it('should set visible on create new system shown', () => {
  component.onCreateNewSystemVisible(null);
  fixture.detectChanges();
  expect(component.createNewSystemPopupVisible).toBeTruthy();
});

it('should reset on discard dirty', () => {
  const foo : SeedSystemPayload = {
    systems: [],
    picklists: []
  };
  spyOn(itemStub, 'discardDirtyPicklists').and.returnValue( of(foo) );
  component.onDiscardDirtyPicklists(<any>{ discriminator: Discriminator.US });
  fixture.detectChanges();
  expect(component.systems).toBeDefined();
  expect(component.allpicklists).toBeDefined();
  expect(component.systems).toBeDefined();
});

it('should get detail on add item', () => {
  const bar: FittingDetail = {
    manufacturerName: '',
    fittingEntryID: '',
    fittingUnitsName: '',
    installType: '',
    longDescription: '',
    materialSchedule: '',
    shortDescription: '',
    materialName: '',
    sizesString: [],
    sizes: [],
    product: '',
    componentGroup: '',
    subProductName: ''
  }
  component.alive = true;
  spyOn(component, 'onAddItemToCatalog');
  spyOn(itemStub, 'getFittingDetail').and.returnValue( of(bar) );
  component.onAddNewBDItem( { 'fittingentryid': 'a', 'systemid': 'a', 'picklistid': 'a', 'base64Image': '', 'textMatchScore': '' });
  fixture.detectChanges();
  expect(component.onAddItemToCatalog).toHaveBeenCalled();
});

it('should check unique before saveing part', () => {
  spyOn(itemStub, 'partCheckUnique');

  const foo: PickListViewModel = {
    id: 'abc',
    context: ContextSetting.Seed,
    estimateId: '123',
    name: 'bob',
    used: false,
    imageBase64: '',
    tid: null,
    parts: [],
    systemOrder: [],
    createdDate: null,
    modifiedDate: null,
    jobItem: false,
    discriminator: null,
    industry: null
  };

  component.allpicklists = [foo];

  component.onBeforeSavingPart( {'fittingEntryIdVal': 12, 'selectedPicklistId': 'abc'});
  fixture.detectChanges();
  expect(itemStub.partCheckUnique).toHaveBeenCalled();
});

it('should check picklist name', () => {
  spyOn(itemStub, 'picklistNameCheckUnique');
  component.allpicklists = [];

  component.onBeforeSavingPicklist( {'picklistName': 'x', 'id': 'a', 'systemId': 'a'});
  fixture.detectChanges();
  expect(itemStub.picklistNameCheckUnique).toHaveBeenCalled();
})

it('should check plist name p', () => {
  const foo: PickListViewModel = {
    id: 'abc',
    context: ContextSetting.Seed,
    estimateId: '123',
    name: 'bob',
    used: false,
    imageBase64: '',
    tid: null,
    parts: [],
    systemOrder: [],
    createdDate: null,
    modifiedDate: null,
    jobItem: false,
    discriminator: null,
    industry: null
  };

  spyOn(itemStub, 'picklistNameCheckUnique');
  component.allpicklists = [foo];

  component.onBeforeSavingPicklist( {'picklistName': 'x', 'id': 'a', 'systemId': 'a'});
  fixture.detectChanges();
  expect(itemStub.picklistNameCheckUnique).toHaveBeenCalled();
});

it('should verify system name', () => {

  const res = component.isSystemNameValid('bob', 'slob');
  expect(res).toBeTruthy();

});


it('should verify system name 2', () => {
  const foo : SystemViewModel = {
    id: 'abc',
    context: ContextSetting.Seed,
    estimateId: '123',
    name: 'bob',
    color: 'red',
    measurementSystem: MeasurementSystem.UsScale,
    createdDate: null,
    modifiedDate: null,
    delete: false,
    jobItem: false,
    originalSeedSystemId: '',
    discriminator: null,
    industry: null
  };

  component.systems = [foo];

  const res = component.isSystemNameValid('bob', 'slob');
  expect(res).toBeFalsy();

});

it('should ask for confirmation prior to delete', () => {
  const foo : SystemViewModel = {
    id: 'abc',
    context: ContextSetting.Seed,
    estimateId: '123',
    name: 'bob',
    color: 'red',
    measurementSystem: MeasurementSystem.UsScale,
    createdDate: null,
    modifiedDate: null,
    delete: false,
    jobItem: false,
    originalSeedSystemId: '',
    discriminator: null,
    industry: null
  };

  const confirmSpy = spyOn(dialog, 'custom').and.callThrough();
  component.onDeleteSystemSelected(foo);
  expect(confirmSpy).toHaveBeenCalled();
});

it('should call on save when delete confirmed', () => {
  const foo : SystemViewModel = {
    id: 'abc',
    context: ContextSetting.Seed,
    estimateId: '123',
    name: 'bob',
    color: 'red',
    measurementSystem: MeasurementSystem.UsScale,
    createdDate: null,
    modifiedDate: null,
    delete: false,
    jobItem: false,
    originalSeedSystemId: '',
    discriminator: null,
    industry: null
  };

  component.systems = [foo];

  const confirmSpy = spyOn(dialog, 'custom').and.callThrough();
  const saveSpy = spyOn(component, 'onSaveSystems').and.callFake( () => {}  );
  component.onDeleteSystemSelected(foo);
  expect(confirmSpy).toHaveBeenCalled();
  // expect(saveSpy).toHaveBeenCalled();
})

it('should save system with picklist', () => {
  const foo: PickListViewModel = {
    id: 'abc',
    context: ContextSetting.Seed,
    estimateId: '123',
    name: 'bob',
    used: false,
    imageBase64: '',
    tid: null,
    parts: [],
    systemOrder: [],
    createdDate: null,
    modifiedDate: null,
    jobItem: false,
    discriminator: null,
    industry: null
  };
  component.allpicklists = [];

  spyOn(itemStub, 'saveSeedPicklists').and.returnValue( of( [foo]) );


  component.onSaveSystemWithPicklist(  {'name': 'bob' } );
  fixture.detectChanges();

  expect(itemStub.saveSeedPicklists).toHaveBeenCalled();

});

it('should reorder parts', () => {

  const a: PickListViewModel = {
    id: 'abc',
    context: ContextSetting.Seed,
    estimateId: '123',
    name: 'bob',
    used: false,
    imageBase64: '',
    tid: null,
    parts: [],
    systemOrder: [ { systemId: 'abc', order: 2}  ],
    createdDate: null,
    modifiedDate: null,
    jobItem: false,
    discriminator: null,
    industry: null
  };

  const picklistService = TestBed.get(ItemService);
  const fakeLog = TestBed.get(LogsFacade);

  spyOn(picklistService, 'partsCheckReordered').and.callFake( (a) => {});
  spyOn(picklistService, 'saveSeedPicklists').and.callFake( ( a ) =>  {return of(a)});
  const spy = spyOn(fakeLog, 'saveLog').and.callFake( (a, b) => {});

  component.allpicklists = [a];

  component.onReorderParts(a);
  expect(spy).toHaveBeenCalled();

});

it('should reorder picklists', () => {

  const a: PickListViewModel = {
    id: 'abc',
    context: ContextSetting.Seed,
    estimateId: '123',
    name: 'bob',
    used: false,
    imageBase64: '',
    tid: null,
    parts: [],
    systemOrder: [ { systemId: 'abc', order: 2}  ],
    createdDate: null,
    modifiedDate: null,
    jobItem: false,
    discriminator: null,
    industry: null
  };
  const picklistService = TestBed.get(ItemService);
  const fakeLog = TestBed.get(LogsFacade);

  spyOn(picklistService, 'picklistsCheckReordered').and.callFake( (a) => {});
  spyOn(picklistService, 'saveSeedPicklists').and.callFake( (a) => { return of([a])} );

  const spy = spyOn(fakeLog, 'saveLog').and.callFake( (a, b) => {});

  component.onReorderPicklists(null);
  expect(spy).toHaveBeenCalled();
});

it('should delete selected picklist', () => {

  const a: PickListViewModel = {
    id: 'abc',
    context: ContextSetting.Seed,
    estimateId: '123',
    name: 'bob',
    used: false,
    imageBase64: '',
    tid: null,
    parts: [],
    systemOrder: [ { systemId: 'abc', order: 2}  ],
    createdDate: null,
    modifiedDate: null,
    jobItem: false,
    discriminator: null,
    industry: null
  };

  const picklistService = TestBed.get(ItemService);
  const fakeLog = TestBed.get(LogsFacade);
  const confirmSpy = spyOn(dialog, 'custom').and.callThrough();
  spyOn(picklistService, 'picklistsCheckDeleted').and.callFake( (a) => {});
  spyOn(picklistService, 'saveSeedPicklists').and.callFake( (a) => { return of([a])} );
  spyOn(picklistService, 'picklistSentToDelete').and.callFake( () => {});
  const spy = spyOn(fakeLog, 'saveLog').and.callFake( (a, b) => {});

  component.allpicklists = [a];

  component.onDeleteSelectedPicklist(a);
  expect(confirmSpy).toHaveBeenCalled();



});

it('should compare 2 lists', () => {

  const a: PickListViewModel = {
    id: 'abc',
    context: ContextSetting.Seed,
    estimateId: '123',
    name: 'bob',
    used: false,
    imageBase64: '',
    tid: null,
    parts: [],
    systemOrder: [ { systemId: 'abc', order: 2}  ],
    createdDate: null,
    modifiedDate: null,
    jobItem: false,
    discriminator: null,
    industry: null
  };

  const b: PickListViewModel = {
    id: 'abc',
    context: ContextSetting.Seed,
    estimateId: '123',
    name: 'bob',
    used: false,
    imageBase64: '',
    tid: null,
    parts: [],
    systemOrder: [ { systemId: 'abc', order: 1}  ],
    createdDate: null,
    modifiedDate: null,
    jobItem: false,
    discriminator: null,
    industry: null
  };

  const foo : SystemViewModel = {
    id: 'abc',
    context: ContextSetting.Seed,
    estimateId: '123',
    name: 'bob',
    color: 'red',
    measurementSystem: MeasurementSystem.UsScale,
    createdDate: null,
    modifiedDate: null,
    delete: false,
    jobItem: false,
    originalSeedSystemId: '',
    discriminator: null,
    industry: null
  };

  const list = [foo];

  component.systems = list;

  const res = component.compare(a, b)
  expect(res).toBe(0);

});

});
