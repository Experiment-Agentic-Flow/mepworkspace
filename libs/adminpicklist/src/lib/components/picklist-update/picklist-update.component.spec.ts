import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { PicklistUpdateComponent } from './picklist-update.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { MeasurementSystem, SystemOrder, ItemService, PersistConfigService } from '@hcworkspace/persist';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { LogsFacade } from '@hcworkspace/logger';

describe('PicklistUpdateComponent', () => {
  let subject: PicklistUpdateComponent;
  let fixture: ComponentFixture<PicklistUpdateComponent>;
  let storeStub: Store<any>;
 
  beforeEach(async(() => {

    const logsFacade: LogsFacade = <any> {
      get allLogs$() {return;},
      loadUserLogs() {},
      saveLog(op, msg) {}
    }

    storeStub = <any>{ select() { return of(); }, dispatch() {}, pipe() {} };
     
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        DevextremeTestDoublesModule
      ],
      declarations: [PicklistUpdateComponent],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => { }, pipe: () => { } }) },
        { provide: LogsFacade, useFactory: () => logsFacade},
        { provide: PersistConfigService, useValue: {} },
      ]
    })
      .compileComponents();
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
      jobItem: false
    };
    const systemOrder: SystemOrder[] = new Array<SystemOrder>();
    const systemOrderView: SystemOrder = {
      systemId: null,
      order: null
    };
    systemOrderView.systemId = '123';
    systemOrderView.order = 1;
    systemOrder.push(systemOrderView);
    subject.allpicklists =  [{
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
      jobItem: false
    }];
   


    fixture.detectChanges();
  });
  
  it('should create', () => { 
    expect(subject.system.color).toEqual('blue');
    expect(subject).toBeTruthy();
  });
});
