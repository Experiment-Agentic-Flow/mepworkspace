import { waitForAsync, ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AdminpicklistComponent } from './adminpicklist.component';
import * as dialog from 'devextreme/ui/dialog';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';
import { Store } from '@ngrx/store';
import { MockComponent } from 'ng-mocks';
import { PicklistComponent } from '../../components/picklist/picklist.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Input, Directive } from '@angular/core';
import { LogsFacade } from '@hcworkspace/logger';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
import {
  PicklistService,
  SystemViewModel,
  SeedSystemPayload,
  PickList,
  ContextSetting,
  SystemOrder,
  FittingDetail
} from '@hcworkspace/hcui/picklist/data-access';
import { AdminPicklistService } from '../../services/adminpicklist.service';

const originalCustomDialog = dialog.custom;

describe('AdminpicklistComponent', () => {
  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
  }
  let component: AdminpicklistComponent;
  let fixture: ComponentFixture<AdminpicklistComponent>;
  let storeStub: Store<any>;
  let picklistServiceStub: PicklistService;
  let adminPicklistServiceStub: AdminPicklistService;

  beforeEach(waitForAsync(() => {
    const logsFacade: LogsFacade = <any>{
      get allLogs$() {
        return;
      },
      loadUserLogs() { },
      saveLog(op, msg) { }
    };

    storeStub = <any>{
      select() {
        return of();
      },
      dispatch() { },
      pipe() { }
    };

    picklistServiceStub = <PicklistService>{
      saveSeedSystems(systems: SystemViewModel[]) { },
      publishPicklists(discriminator: Discriminator) { },
      saveSeedPicklists(picklists: PickList[]) { },
      discardDirtyPicklists(context: ContextSetting, discriminator: Discriminator) { },
      getFittingDetail(id: string) { }
    };

    adminPicklistServiceStub = <AdminPicklistService>{
      systemsReordered$: of(false),
      picklistsPublished$: of(false),
      picklistsRevertChanges$: of(false),
      setSystemsIsReordered(isReordered: boolean) { },
      updateSystems(system: SystemViewModel[]) { },
      setPartsIsReordered(isReordered: boolean) { },
      setPicklistsIsReordered(isReordered: boolean) { },
      setPicklistsIsPublished(isPublished: boolean) { },
      setPicklistsIsRevertChanges(isRevertChanges: boolean) { },
      updatePicklist(picklist: PickList) { },
      setPartCurdProgress(inProgress: boolean) { },
      setPicklistIsDeleted(isDeleted: boolean) { },
      deletePicklist(picklist: PickList) { },
      setPicklistNameIsUnique(isUnique: boolean) { },
      setPartIsUnique(isUnique: boolean) { },
      updateAllPicklists(picklists: PickList[]) { }
    };

    (dialog as any).custom = originalCustomDialog;

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, RouterTestingModule, HttpClientTestingModule],
      declarations: [AdminpicklistComponent, MockComponent(PicklistComponent), BusyStubDirective],
      providers: [
        { provide: Store, useFactory: () => storeStub },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: PicklistService, useFactory: () => picklistServiceStub },
        { provide: AdminPicklistService, useFactory: () => adminPicklistServiceStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdminpicklistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update picklist service when a new picklist selected', () => {
    spyOn(adminPicklistServiceStub, 'updatePicklist');

    component.onSelectedPicklistEmit(<any>{ id: 'abc' });

    expect(adminPicklistServiceStub.updatePicklist).toHaveBeenCalledWith({ id: 'abc' });
  });

  it('should save systems after editing a system', () => {
    component.systems = [];
    spyOn(component, 'onSaveSystems');

    component.onEditSingleSystem(<any>{});

    expect(component.onSaveSystems).toHaveBeenCalled();
  });

  it('should save system after editing a picklist', () => {
    spyOn(component, 'onSaveSystemWithPicklist');

    component.onEditSelectedPicklist(<any>{});

    expect(component.onSaveSystemWithPicklist).toHaveBeenCalled();
  });

  it('should call isSystemNameValid from isValid', () => {
    spyOn(component, 'isSystemNameValid');

    component.isValid('', '');

    expect(component.isSystemNameValid).toHaveBeenCalled();
  });

  it('should set systems on save', () => {
    const foo: SystemViewModel = {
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
    spyOn(picklistServiceStub, 'saveSeedSystems').and.returnValue(of(list));
    component.onSaveSystems(list);
    fixture.detectChanges();
    expect(component.systems).toBeTruthy();
  });

  it('should report save error to console', () => {
    const foo: SystemViewModel = <any>{};
    const list = [foo];
    spyOn(picklistServiceStub, 'saveSeedSystems').and.returnValue(throwError('error'));
    spyOn(console, 'log').and.callThrough();

    component.onSaveSystems(list);
    fixture.detectChanges();

    expect(console.log).toHaveBeenCalledWith('error');
  });

  it('should set picklists on publish', () => {
    const foo: PickList = {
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
    const bar: SeedSystemPayload = {
      systems: [],
      picklists: [foo]
    };

    const list = [foo];

    spyOn(picklistServiceStub, 'publishPicklists').and.returnValue(of(bar));
    component.onPublishPicklists({
      list,
      discriminator: {
        name: 'US: Mechanical',
        region: Discriminator.US,
        industry: DiscriminatorIndustry.Mechanical
      }
    });
    fixture.detectChanges();
    expect(component.allpicklists).toBeTruthy();
  });

  it('should report publish picklists error to console', () => {
    const foo: PickList = <any>{};
    const list = [foo];
    spyOn(picklistServiceStub, 'publishPicklists').and.returnValue(throwError('error'));
    spyOn(console, 'log').and.callThrough();

    component.onPublishPicklists({
      list,
      discriminator: {
        name: 'US: Mechanical',
        region: Discriminator.US,
        industry: DiscriminatorIndustry.Mechanical
      }
    });
    fixture.detectChanges();

    expect(console.log).toHaveBeenCalledWith('error');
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
    const foo: PickList = {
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
    spyOn(picklistServiceStub, 'saveSeedPicklists').and.returnValue(of([foo]));
    component.onAddItemToCatalog({ longDescription: 'bleh' });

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
    const foo: SeedSystemPayload = {
      systems: [],
      picklists: []
    };
    spyOn(picklistServiceStub, 'discardDirtyPicklists').and.returnValue(of(foo));
    component.onDiscardDirtyPicklists(<any>{ discriminator: Discriminator.US });
    fixture.detectChanges();
    expect(component.systems).toBeDefined();
    expect(component.allpicklists).toBeDefined();
    expect(component.systems).toBeDefined();
  });

  it('should report reset error to console', () => {
    spyOn(picklistServiceStub, 'discardDirtyPicklists').and.returnValue(throwError('error'));
    spyOn(console, 'log').and.callThrough();

    component.onDiscardDirtyPicklists(<any>{ discriminator: Discriminator.US });
    fixture.detectChanges();

    expect(console.log).toHaveBeenCalledWith('error');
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
    };
    component.alive = true;
    spyOn(component, 'onAddItemToCatalog');
    spyOn(picklistServiceStub, 'getFittingDetail').and.returnValue(of(bar));
    component.onAddNewBDItem({
      fittingentryid: 'a',
      systemid: 'a',
      picklistid: 'a',
      base64Image: '',
      textMatchScore: ''
    });
    fixture.detectChanges();
    expect(component.onAddItemToCatalog).toHaveBeenCalled();
  });

  it('should check unique before saving part', () => {
    const foo: PickList = <any>{ id: 'abc', name: 'bob', parts: [] };

    spyOn(adminPicklistServiceStub, 'setPartIsUnique');
    component.allpicklists = [foo];

    component.onBeforeSavingPart({ fittingEntryIdVal: 12, selectedPicklistId: 'abc' });
    fixture.detectChanges();
    expect(adminPicklistServiceStub.setPartIsUnique).toHaveBeenCalledWith(true);
  });

  it('should check unique before saving part 2', () => {
    const foo: PickList = <any>{ id: 'abc', name: 'bob', parts: [] };

    spyOn(adminPicklistServiceStub, 'setPartIsUnique');
    component.allpicklists = [foo];

    component.onBeforeSavingPart({ fittingEntryIdVal: 12, selectedPicklistId: 'x' });
    fixture.detectChanges();
    expect(adminPicklistServiceStub.setPartIsUnique).toHaveBeenCalledWith(false);
  });

  it('should check unique before saving part 3', () => {
    const foo: PickList = <any>{ id: 'abc', name: 'bob', parts: [{ fittingMetaData: { fittingEntryId: 'id-1' } }] };

    spyOn(adminPicklistServiceStub, 'setPartIsUnique');
    component.allpicklists = [foo];

    component.onBeforeSavingPart({ fittingEntryIdVal: 'id-1', selectedPicklistId: 'abc' });
    fixture.detectChanges();
    expect(adminPicklistServiceStub.setPartIsUnique).toHaveBeenCalledWith(false);
  });

  it('should check unique before saving part 4', () => {
    const foo: PickList = <any>{ id: 'abc', name: 'bob', parts: [{ fittingMetaData: { fittingEntryId: 'id-1' } }] };

    spyOn(adminPicklistServiceStub, 'setPartIsUnique');
    component.allpicklists = [];

    component.onBeforeSavingPart({ fittingEntryIdVal: 'id-1', selectedPicklistId: 'abc' });
    fixture.detectChanges();
    expect(adminPicklistServiceStub.setPartIsUnique).not.toHaveBeenCalled();
  });

  it('should check picklist name', () => {
    spyOn(adminPicklistServiceStub, 'setPicklistNameIsUnique');
    component.allpicklists = [];

    component.onBeforeSavingPicklist({ picklistName: 'x', id: 'a', systemId: 'a' });
    fixture.detectChanges();
    expect(adminPicklistServiceStub.setPicklistNameIsUnique).toHaveBeenCalled();
  });

  it('should check picklist name 2', () => {
    const foo: PickList = <any>{ id: 'abc', name: 'bob' };

    spyOn(adminPicklistServiceStub, 'setPicklistNameIsUnique');
    component.allpicklists = [foo];

    component.onBeforeSavingPicklist({ picklistName: 'x', id: 'a', systemId: 'a' });
    fixture.detectChanges();
    expect(adminPicklistServiceStub.setPicklistNameIsUnique).toHaveBeenCalledWith(true);
  });

  it('should check picklist name 3', () => {
    const foo: PickList = <any>{ id: 'abc', name: 'bob' };

    spyOn(adminPicklistServiceStub, 'setPicklistNameIsUnique');
    component.allpicklists = [foo];

    component.onBeforeSavingPicklist({ picklistName: 'bob', id: 'a', systemId: 'a' });
    fixture.detectChanges();
    expect(adminPicklistServiceStub.setPicklistNameIsUnique).toHaveBeenCalledWith(false);
  });

  it('should verify system name', () => {
    const res = component.isSystemNameValid('bob', 'slob');
    expect(res).toBeTruthy();
  });

  it('should verify system name 2', () => {
    const foo: SystemViewModel = <any>{ id: 'abc', name: 'bob' };
    component.systems = [foo];

    const res = component.isSystemNameValid('bob', 'slob');
    expect(res).toBeFalsy();
  });

  it('should verify system name 3', () => {
    component.systems = [];

    const res = component.isSystemNameValid('bob', 'slob');

    expect(res).toBeTruthy();
  });

  it('should ask for confirmation prior to delete', fakeAsync(() => {
    const foo: SystemViewModel = <any>{ id: 'abc', };
    const confirmSpy = (dialog as any).custom = jasmine.createSpy('custom').and.returnValue({ show() { return Promise.resolve(false); } });
    const saveSpy = spyOn(component, 'onSaveSystems');

    component.onDeleteSystemSelected(foo);
    flush();

    expect(confirmSpy).toHaveBeenCalled();
    expect(saveSpy).not.toHaveBeenCalled();
  }));

  it('should call on save when delete confirmed', fakeAsync(() => {
    const foo: SystemViewModel = <any>{ id: 'abc', };
    component.systems = [foo];
    const confirmSpy = (dialog as any).custom = jasmine.createSpy('custom').and.returnValue({ show() { return Promise.resolve(true); } });
    const saveSpy = spyOn(component, 'onSaveSystems');

    component.onDeleteSystemSelected(foo);
    flush();

    expect(confirmSpy).toHaveBeenCalled();
    expect(saveSpy).toHaveBeenCalled();
  }));

  it('should save system with picklist without id', () => {
    const foo: PickList = {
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

    spyOn(picklistServiceStub, 'saveSeedPicklists').and.returnValue(of([foo]));
    component.onSaveSystemWithPicklist({ name: 'bob' });
    fixture.detectChanges();

    expect(picklistServiceStub.saveSeedPicklists).toHaveBeenCalled();
  });

  it('should save system with picklist with id', () => {
    const foo: PickList = {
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

    spyOn(picklistServiceStub, 'saveSeedPicklists').and.returnValue(of([foo]));
    component.onSaveSystemWithPicklist({ id: 'id-1', name: 'bob' });
    fixture.detectChanges();

    expect(picklistServiceStub.saveSeedPicklists).toHaveBeenCalled();
  });

  it('should report save system with picklist error to console', () => {
    component.allpicklists = [];

    spyOn(picklistServiceStub, 'saveSeedPicklists').and.returnValue(throwError('error'));
    spyOn(console, 'log').and.callThrough();
    component.onSaveSystemWithPicklist({ name: 'bob' });
    fixture.detectChanges();

    expect(console.log).toHaveBeenCalledWith('error');
  });

  it('should reorder parts', () => {
    const a: PickList = {
      id: 'abc',
      context: ContextSetting.Seed,
      estimateId: '123',
      name: 'bob',
      used: false,
      imageBase64: '',
      tid: null,
      parts: [],
      systemOrder: [{ systemId: 'abc', order: 2 }],
      createdDate: null,
      modifiedDate: null,
      jobItem: false,
      discriminator: null,
      industry: null
    };

    const picklistService = TestBed.inject(PicklistService) as PicklistService;
    const adminPicklistService = TestBed.inject(AdminPicklistService) as AdminPicklistService;
    const fakeLog = TestBed.inject(LogsFacade);

    spyOn(adminPicklistService, 'setPartsIsReordered').and.callFake(a => { });
    spyOn(picklistService, 'saveSeedPicklists').and.callFake(a => {
      return of(a);
    });
    const spy = spyOn(fakeLog, 'saveLog').and.callFake((a, b) => { });

    component.allpicklists = [a];

    component.onReorderParts(a);
    expect(spy).toHaveBeenCalled();
  });

  it('should report reorder parts error to console', () => {
    const a: PickList = <any>{};
    const picklistService = TestBed.inject(PicklistService) as PicklistService;
    const adminPicklistService = TestBed.inject(AdminPicklistService) as AdminPicklistService;

    spyOn(adminPicklistService, 'setPartsIsReordered').and.callFake(a => { });
    spyOn(picklistService, 'saveSeedPicklists').and.returnValue(throwError('error'));
    spyOn(console, 'log').and.callThrough();
    component.allpicklists = [a];

    component.onReorderParts(a);
    expect(console.log).toHaveBeenCalledWith('error');
  });

  it('should reorder picklists', () => {
    const a: PickList = {
      id: 'abc',
      context: ContextSetting.Seed,
      estimateId: '123',
      name: 'bob',
      used: false,
      imageBase64: '',
      tid: null,
      parts: [],
      systemOrder: [{ systemId: 'abc', order: 2 }],
      createdDate: null,
      modifiedDate: null,
      jobItem: false,
      discriminator: null,
      industry: null
    };
    const picklistService = TestBed.inject(PicklistService) as PicklistService;
    const adminPicklistService = TestBed.inject(AdminPicklistService) as AdminPicklistService;
    const fakeLog = TestBed.inject(LogsFacade);

    spyOn(adminPicklistService, 'setPicklistsIsReordered').and.callFake(a => { });
    spyOn(picklistService, 'saveSeedPicklists').and.callFake(a => {
      return of(a);
    });

    const spy = spyOn(fakeLog, 'saveLog').and.callFake((a, b) => { });

    component.onReorderPicklists(null);
    expect(spy).toHaveBeenCalled();
  });

  it('should report reorder picklists error to console', () => {
    const a: PickList = <any>{};
    const picklistService = TestBed.inject(PicklistService) as PicklistService;
    const adminPicklistService = TestBed.inject(AdminPicklistService) as AdminPicklistService;

    spyOn(adminPicklistService, 'setPicklistsIsReordered').and.callFake(a => { });
    spyOn(picklistService, 'saveSeedPicklists').and.returnValue(throwError('error'));
    spyOn(console, 'log').and.callThrough();

    component.onReorderPicklists(null);
    expect(console.log).toHaveBeenCalledWith('error');
  });

  it('should delete selected picklist', fakeAsync(() => {
    const picklist: PickList = <any>{ id: 'abc' };
    const picklistService = TestBed.inject(PicklistService) as PicklistService;
    const adminPicklistService = TestBed.inject(AdminPicklistService) as AdminPicklistService;
    const fakeLog = TestBed.inject(LogsFacade);
    const confirmSpy = (dialog as any).custom = jasmine.createSpy('custom').and.returnValue({ show() { return Promise.resolve(true); } });
    spyOn(adminPicklistService, 'setPicklistIsDeleted').and.callFake(a => { });
    spyOn(picklistService, 'saveSeedPicklists').and.callFake(a => of(a));
    spyOn(adminPicklistService, 'deletePicklist').and.callFake(() => { });
    spyOn(fakeLog, 'saveLog').and.callFake((a, b) => { });
    component.allpicklists = [picklist];

    component.onDeleteSelectedPicklist(picklist);
    flush();

    expect(confirmSpy).toHaveBeenCalled();
  }));
});
