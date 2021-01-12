import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { Contract, ContractsFacade } from '@hcworkspace/hcui/contracts/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Status } from 'libs/hcui/contracts/data-access/src/lib/models/status';
import { of } from 'rxjs';
import { ContractsGridComponent } from './contracts-grid.component';

describe('ContractsGridComponent', () => {
  let component: ContractsGridComponent;
  let fixture: ComponentFixture<ContractsGridComponent>;
  let contractsFacadeStub: ContractsFacade;

  const contracts: Contract[] = [
    {
      id: '1',
      name: 'Test1',
      description: 'Description for Test1.',
      creationDate: new Date('01.02.2021'),
      status: Status.InProgress
    },
    {
      id: '2',
      name: 'Test2',
      description: 'Description for Test2.',
      creationDate: new Date('03.02.2021'),
      status: Status.Done
    },
    {
      id: '3',
      name: 'Test3',
      description: 'Description for Test3.',
      creationDate: new Date('03.02.2021'),
      status: Status.DoneArchived
    }
  ];

  contractsFacadeStub = <any>{
    get contracts$() {
      return of(contracts);
    }
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ContractsGridComponent],
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ContractsFacade, useValue: contractsFacadeStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContractsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
