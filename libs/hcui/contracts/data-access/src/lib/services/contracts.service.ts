import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Contract } from '../models/contract';
import { Status } from '../models/status';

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
  }

  getContracts(): Observable<Contract[]> {
    return of(this.mockedContracts);
  }
}
