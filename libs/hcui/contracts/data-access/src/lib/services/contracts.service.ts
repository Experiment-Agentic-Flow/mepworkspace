import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Contract } from '../models/contract';
import { ContractStatus } from '../models/contract-status';

@Injectable({
  providedIn: 'root'
})
export class ContractsService {
  mockedContracts: Contract[];

  constructor() {
    this.mockedContracts = [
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
  }

  getContracts(): Observable<Contract[]> {
    return of(this.mockedContracts);
  }
}
