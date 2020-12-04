import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ManagePicklistComponent } from './manage-picklist.component';
import { PersistConfigService } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { ColorselectorComponent } from '@hcworkspace/share';
import { MockComponent } from 'ng-mocks';
import { LogsFacade } from '@hcworkspace/logger';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
import { MepFeatureConfigService } from '@hcworkspace/mepfeature';
import { PickList, SystemOrder } from '@hcworkspace/hcui/picklist/data-access';
import { AdminPicklistService } from '../../services/adminpicklist.service';
import { PickListViewModel } from '../../model/picklist-view.model';

describe('ManagePicklistComponent', () => {
  let subject: ManagePicklistComponent;
  let fixture: ComponentFixture<ManagePicklistComponent>;
  let storeStub: Store<any>;
  let adminPicklistServiceStub;

  beforeEach(async(() => {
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
    adminPicklistServiceStub = <AdminPicklistService>{
      picklistNameUnique$: of(true),
      picklistToUpdate$: of({}),
      picklistToDelete$: of({})
    };

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, HttpClientTestingModule],
      declarations: [ManagePicklistComponent, MockComponent(ColorselectorComponent)],
      providers: [
        { provide: Store, useFactory: () => storeStub },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: PersistConfigService, useValue: {} },
        { provide: MepFeatureConfigService, useValue: {} },
        { provide: AdminPicklistService, useFactory: () => adminPicklistServiceStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ManagePicklistComponent);
    subject = fixture.componentInstance;
    subject.system = {
      id: '123',
      context: null,
      estimateId: null,
      name: null,
      color: null,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      jobItem: false,
      originalSeedSystemId: null,
      measurementSystem: MeasurementSystem.UsScale,
      discriminator: Discriminator.US,
      industry: DiscriminatorIndustry.Mechanical
    };

    const systemOrder: SystemOrder[] = new Array<SystemOrder>();
    const systemOrderView: SystemOrder = {
      systemId: null,
      order: null
    };
    systemOrderView.systemId = '123';
    systemOrderView.order = 1;
    systemOrder.push(systemOrderView);
    subject.allpicklists = <any>[
      {
        id: '123',
        tid: '111',
        context: null,
        name: 'abc',
        parts: [],
        systemOrder: systemOrder
      }
    ];
    subject.picklistsForSystem = [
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

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should create with picklists available', () => {
    const adminpicklist = TestBed.inject(AdminPicklistService);
    adminpicklist.picklistToUpdate$ = of(undefined);
    adminpicklist.picklistToDelete$ = of(undefined);
    const myFixture = TestBed.createComponent(ManagePicklistComponent);
    const mySubject = myFixture.componentInstance;
    mySubject.system = subject.system;
    mySubject.allpicklists = subject.allpicklists;

    spyOn(mySubject, 'setDataSource').and.callFake(() => { });
    myFixture.detectChanges();

    expect(mySubject).toBeTruthy();
  });

  it('should create without picklists available', () => {
    const myFixture = TestBed.createComponent(ManagePicklistComponent);
    const mySubject = myFixture.componentInstance;
    mySubject.system = subject.system;
    mySubject.picklistsForSystem = [];
    mySubject.allpicklists = undefined;

    spyOn(mySubject, 'setDataSource').and.callFake(() => { });
    spyOn(mySubject, 'initPicklistDeleted').and.callFake(() => { });
    spyOn(mySubject, 'initSystemUpdate').and.callFake(() => { });
    myFixture.detectChanges();

    expect(mySubject).toBeTruthy();
  });

  it('should emit backButtonClicked from navigateManageParts', () => {
    spyOn(subject.backButtonClicked, 'emit');

    subject.navigateManageParts(null);
    fixture.detectChanges();

    expect(subject.backButtonClicked.emit).toHaveBeenCalled();
  });

  it('should emit selectedPicklistEmit from selectParts', () => {
    const picklist: PickList = <any>{ name: 'abc' };
    spyOn(subject.selectedPicklistEmit, 'emit');

    subject.selectParts(picklist);
    fixture.detectChanges();

    expect(subject.selectedPicklistEmit.emit).toHaveBeenCalledWith(subject.allpicklists[0]);
  });

  it('should emit selectedPicklistEmit from selectParts 2', () => {
    subject.allpicklists[0].parts = [<any>{ id: 'id-1' }];
    const picklist: PickList = <any>{ name: 'abc' };
    spyOn(subject.selectedPicklistEmit, 'emit');

    subject.selectParts(picklist);
    fixture.detectChanges();

    expect(subject.selectedPicklistEmit.emit).toHaveBeenCalledWith(subject.allpicklists[0]);
  });

  it('should call beforeSavingSystem from validateCallBackSystemNotTaken', () => {
    const func = (systemName: string, id: string): boolean => true;
    subject.beforeSavingSystem = func;

    const res = subject.validateCallBackSystemNotTaken({ value: 'val' });

    expect(res).toBe(true);
  });

  it('should make deleted picklist available for import', () => {
    adminPicklistServiceStub.picklistToDelete$ = of({ id: '123'});
    const myFixture = TestBed.createComponent(ManagePicklistComponent);
    const mySubject = myFixture.componentInstance;
    mySubject.system = subject.system;
    mySubject.allpicklists = subject.allpicklists;
    mySubject.picklistsForSystem = subject.picklistsForSystem;
    mySubject.picklistsForImport = [];

    myFixture.detectChanges();

    expect(mySubject.picklistsForSystem[0].id).toEqual('123');
  });

  it('should be true on show add picklist', () => {
    subject.showAddPicklistPopup();
    fixture.detectChanges();
    expect(subject.addPicklistPopupVisible).toBeTruthy();
  });

  it('should emit on form submit', () => {
    subject.newPicklistForm = <any>{
      instance: {
        resetValues() { },
        validate() {
          return { isValid: true };
        }
      }
    };
    spyOn(subject.saveSystemWithPicklist, 'emit');
    subject.onNewPicklistFormSubmit(null);
    fixture.detectChanges();
    expect(subject.saveSystemWithPicklist.emit).toHaveBeenCalled();
  });

  it('should emit on validate', () => {
    subject.newPicklist = new PickListViewModel();
    subject.newPicklist.id = 'id';
    spyOn(subject.picklistNameUniqueEmit, 'emit');
    subject.validateCallBackPicklistNotTaken({ value: 'foo' });
    fixture.detectChanges();
    expect(subject.picklistNameUniqueEmit.emit).toHaveBeenCalled();
  });

  it('should be false on cancel', () => {
    subject.newPicklistForm = <any>{
      instance: {
        resetValues() { },
        validate() {
          return { isValid: true };
        }
      }
    };
    subject.onCancel(null);
    fixture.detectChanges();
    expect(subject.addPicklistPopupVisible).toBeFalsy();
  });

  it('should be false on cancel import', () => {
    subject.importPicklistForm = <any>{
      instance: {
        resetValues() { },
        validate() {
          return { isValid: true };
        }
      }
    };
    subject.onCancelImport(null);
    fixture.detectChanges();
    expect(subject.importPicklistPopupVisible).toBeFalsy();
  });

  it('should be false on submit', () => {
    subject.picklistItem.id = '123';
    subject.onExistingPicklistFormSubmit(null);
    fixture.detectChanges();
    expect(subject.importPicklistPopupVisible).toBeFalsy();
  });

  it('should be false on original submit', () => {
    const spy = spyOn(subject.editSingleSystem, 'emit');
    subject.onFormSubmit(null);
    expect(spy).toHaveBeenCalled();
  });

  it('should set color on change', () => {
    const red = { color: 'red' };
    subject.onColorChange(red);
    expect(subject.systemCopy.color).toBeTruthy();
  });

  it('cancel edit should set copy to system', () => {
    subject.systemCopy = null;
    subject.onCancelEditSystem(null);
    expect(subject.systemCopy).toBeTruthy();
  });

  it('item reorder should call data source', () => {
    const spy = spyOn(subject, 'setDataSource').and.callFake(() => { });
    subject.itemReordered({ fromIndex: 0, toIndex: 0 });
    expect(spy).toHaveBeenCalled();
  });

  it('should set the discriminator for picklist based on parent system', () => {
    subject.showAddPicklistPopup();
    expect(subject.newPicklist.discriminator).toBe(subject.system.discriminator);
  });

  it('it should compare 1', () => {
    const abc: PickList = <any>{
      id: 'abc',
      systemOrder: [{ systemId: 'abc', order: 1 }]
    };

    const ekp: PickList = <any>{
      id: 'abc',
      systemOrder: [{ systemId: 'abc', order: 1 }]
    };

    subject.system = <any>{ id: 'abc' };
    const result = subject.compare(abc, ekp);
    expect(result).toBe(0);
  });

  it('it should compare 2', () => {
    const abc: PickList = <any>{
      id: 'abc',
      systemOrder: [{ systemId: 'abc', order: 1 }]
    };

    const ekp: PickList = <any>{
      id: 'abc',
      systemOrder: [{ systemId: 'abc', order: 2 }]
    };

    subject.system = <any>{ id: 'abc' };
    const result = subject.compare(abc, ekp);
    expect(result).toBe(-1);
  });

  it('it should compare 3', () => {
    const abc: PickList = <any>{
      id: 'abc',
      systemOrder: [{ systemId: 'abc', order: 2 }]
    };

    const ekp: PickList = <any>{
      id: 'abc',
      systemOrder: [{ systemId: 'abc', order: 1 }]
    };

    subject.system = <any>{ id: 'abc' };
    const result = subject.compare(abc, ekp);
    expect(result).toBe(1);
  });
});
