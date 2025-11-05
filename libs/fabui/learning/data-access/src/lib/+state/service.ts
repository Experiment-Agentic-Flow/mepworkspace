import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class DataAccessService {
  getSampleStrings(): Observable<string[]> {
    // Simulate API call
    return of(['Alpha', 'Bravo', 'Charlie']);
  }
}
