import { Injectable } from '@angular/core';
import { SystemWbs } from '../models/systemwbs';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SystemwbsService {

  constructor() { }

  getAllSystemWbses(): Observable<SystemWbs[]> {
    return of(this.getMockSystemWbses());
  }

  private getMockSystemWbses() {
    const equipment: Array<SystemWbs> = [
      {
        id: 'mockId1',
        name: 'Job Cost Phase'
      },
      {
        id: 'mockId2',
        name: 'Material Class'
      },
      {
        id: 'mockId3',
        name: 'Test'
      },
      {
        id: 'mockId4',
        name: 'Test1'
      },
    ];
    return equipment;
  }
}
