import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { PicklistUpdateComponent } from './picklist-update.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PersistConfigService } from '@hcworkspace/persist';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { LogsFacade } from '@hcworkspace/logger';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
import { MepFeatureConfigService } from '@hcworkspace/mepfeature';
import {
  SystemOrder,
  PickList,
  ContextSetting,
  Hardware
} from '@hcworkspace/hcui/picklist/data-access';
import { AdminPicklistService } from '../../services/adminpicklist.service';

describe('PicklistUpdateComponent', () => {
  let subject: PicklistUpdateComponent;
  let fixture: ComponentFixture<PicklistUpdateComponent>;
  let storeStub: Store<any>;

  beforeEach(async(() => {
    const logsFacade: LogsFacade = <any>{
      get allLogs$() {
        return;
      },
      loadUserLogs() {},
      saveLog(op, msg) {}
    };

    storeStub = <any>{
      select() {
        return of();
      },
      dispatch() {},
      pipe() {}
    };
    const adminPiclistServiceStub = <AdminPicklistService>{
      allPicklistsToUpdate$: of(undefined)
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, DevextremeTestDoublesModule],
      declarations: [PicklistUpdateComponent],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: PersistConfigService, useValue: {} },
        { provide: MepFeatureConfigService, useValue: {} },
        { provide: AdminPicklistService, useFactory: () => adminPiclistServiceStub }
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

  it('it should compare', () => {
    class PIckListStub implements PickList {
      id: string;
      context: ContextSetting;
      name: string;
      used: boolean;
      imageBase64: string;
      estimateId: string;
      tid: string;
      parts: Hardware[];
      systemOrder: SystemOrder[];
      createdDate: string | Date;
      modifiedDate: string | Date;
      jobItem: boolean;
      discriminator: Discriminator;
      industry: DiscriminatorIndustry;
    }

    const abc: PIckListStub = {
      id: 'abc',
      context: ContextSetting.Estimate,
      name: 'abc',
      used: true,
      imageBase64: '',
      estimateId: '',
      tid: '',
      parts: null,
      systemOrder: [{ systemId: 'abc', order: 1 }],
      createdDate: null,
      modifiedDate: null,
      jobItem: false,
      discriminator: null,
      industry: null
    };

    const ekp: PIckListStub = {
      id: 'abc',
      context: ContextSetting.Estimate,
      name: 'abc',
      used: true,
      imageBase64: '',
      estimateId: '',
      tid: '',
      parts: null,
      systemOrder: [{ systemId: 'abc', order: 1 }],
      createdDate: null,
      modifiedDate: null,
      jobItem: false,
      discriminator: null,
      industry: null
    };

    subject.system = <any>{ id: 'abc' };
    const result = subject.compare(abc, ekp);
    expect(result).toBe(0);
  });
});
