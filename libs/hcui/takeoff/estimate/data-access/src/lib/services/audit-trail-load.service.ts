import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AuditTrailLoadService {
  constructor() {}

  //This is used for mocking the AuditTrail datasource load function in tests
  getLoadFunction() {
    return undefined;
  }
}
