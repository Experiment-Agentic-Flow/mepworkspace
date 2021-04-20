import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class DirectCostsLoadService {
  constructor() {}
  //This is used for mocking the Direct costs datasource load function in tests
  getLoadFunction() {
    return undefined;
  }
}
