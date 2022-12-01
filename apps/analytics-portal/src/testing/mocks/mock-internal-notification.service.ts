import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})

export class MockInternalNotificationService {
  constructor() {}

  public sendRequestPremium(pageName: string): Observable<any> {
    return of({});
  }

  public showRequestPremiumSuccess(){}
}
