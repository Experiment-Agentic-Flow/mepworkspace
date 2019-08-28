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
        id: 'id1',
        name: 'Job Cost Phase'
      },
      {
        id: 'id2',
        name: 'Material Class'
      },
      {
        id: 'id3',
        name: 'Uniformat'
      },
      {
        id: 'id4',
        name: 'Test'
      }
    ];
    return equipment;
  }
}
