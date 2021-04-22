import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { Contract, ContractsFacade, ContractStatus } from '@hcworkspace/hcui/contracts/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ContractsOverviewComponent } from './contracts-overview.component';


describe('ContractsOverviewComponent', () => {
  let component: ContractsOverviewComponent;
  let fixture: ComponentFixture<ContractsOverviewComponent>;

  let contractsFacadeStub: ContractsFacade;

  const contracts: Contract[] = [
    {
      id: '1',
      name: 'Test1',
      description:
        'Description for Test1. Description for Test1. Description for Test1. Description for Test1. Description for Test1. Description for Test1. Description for Test1. Description for Test1. Description for Test1. Description for Test1. Description for Test1. Description for Test1. Description for Test1. Description for Test1.',
      creationDate: new Date('01.02.2020'),
      status: ContractStatus.InProgress
    },
    {
      id: '2',
      name: 'Test2',
      description: 'Description for Test2.',
      creationDate: new Date('03.02.2021'),
      status: ContractStatus.Done
    },
    {
      id: '3',
      name: 'Test3',
      description: 'Description for Test3.',
      creationDate: new Date('03.02.2020'),
      status: ContractStatus.DoneArchived
    }
  ];

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ContractsOverviewComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContractsOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

});
