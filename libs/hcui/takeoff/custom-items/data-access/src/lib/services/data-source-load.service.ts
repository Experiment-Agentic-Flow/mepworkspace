import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class DataSourceLoadService {
  constructor() {}

  //This is used for mocking the datasource load function in tests
  getLoadFunction() {
    return undefined;
  }
}
