import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { PicklistUpdateComponent } from './picklist-update.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PersistConfigService } from '@hcworkspace/persist';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { LogsFacade } from '@hcworkspace/logger';
import { MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
import { MepFeatureConfigService } from '@hcworkspace/mepfeature';
import { SystemOrder, PickList } from '@hcworkspace/hcui/picklist/data-access';
import { AdminPicklistService } from '../../services/adminpicklist.service';

describe('PicklistUpdateComponent', () => {
  let subject: PicklistUpdateComponent;
  let fixture: ComponentFixture<PicklistUpdateComponent>;
  let storeStub: Store<any>;

  const adminPicklistServiceStub = <AdminPicklistService>{
    allPicklistsToUpdate$: of(undefined)
  };

  beforeEach(async(() => {
    adminPicklistServiceStub.allPicklistsToUpdate$ = of(undefined);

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

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, DevextremeTestDoublesModule],
      declarations: [PicklistUpdateComponent],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => { }, pipe: () => { } }) },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: PersistConfigService, useValue: {} },
        { provide: MepFeatureConfigService, useValue: {} },
        { provide: AdminPicklistService, useFactory: () => adminPicklistServiceStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PicklistUpdateComponent);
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
    systemOrderView.systemId = '456';
    systemOrderView.order = 2;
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
      },
      {
        id: '456',
        tid: '222',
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
    expect(subject.system.color).toEqual('blue');
    expect(subject).toBeTruthy();
  });

  it('should set allpicklists in monitorAllPicklistsSentToUpdate()', () => {
    const adminpicklist = TestBed.inject(AdminPicklistService);
    adminpicklist.allPicklistsToUpdate$ = of(<any>[{ id: 'id-1' }]);

    subject.monitorAllPicklistsSentToUpdate();

    expect(subject.allpicklists).toEqual(<any>[{ id: 'id-1' }]);
  });

  it('it should compare two picklists of equal order', () => {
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

  it('it should compare when picklist As order is less that picklist Bs', () => {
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

  it('it should compare when picklist As order is greater that picklist Bs', () => {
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
