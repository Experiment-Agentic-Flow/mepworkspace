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
        name: 'Wbs 1'
      },
      {
        id: 'mockId2',
        name: 'Wbs 2'
      }
    ];
    return equipment;
  }
}
