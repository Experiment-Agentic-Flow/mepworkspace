import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { Contract, ContractsFacade, ContractStatus } from '@hcworkspace/hcui/contracts/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';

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

  contractsFacadeStub = <any>{
    get contracts$() {
      return of(contracts);
    }
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ContractsOverviewComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ContractsFacade, useValue: contractsFacadeStub }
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

  it('should format date', () => {
    const expectedDate = '09/24/2020';
    const date = new Date(2020, 8, 24);

    const result = component.dateFormatter.formatter(date);

    expect(result).toEqual(expectedDate);
  });

  it('should return date if date is valid while parsing it', () => {
    const date = new Date(2020, 8, 24);
    spyOn(component.dateFns, "parse").and.returnValues(date);
    spyOn(component.dateFns, "isValid").and.returnValues(true);
    spyOn(component.dateFns, "toDate").and.callThrough();

    const result = component.dateFormatter.parser(date);

    expect(result).toEqual(date);
  });

  it('should return empty string if date is not valid while parsing it', () => {
    const date = 'invalid date';
    spyOn(component.dateFns, "parse").and.returnValues(date);
    spyOn(component.dateFns, "isValid").and.returnValues(false);
    spyOn(component.dateFns, "toDate").and.callThrough();

    const result = component.dateFormatter.parser(date);

    expect(result).toEqual('');
  });
});
