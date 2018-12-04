import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ItemService {

  constructor() { }

  getContextList() {
    return contextListOfValues;
     }
}


export class ContextLookup {
  ID: number;
  Name: string;
}
const contextListOfValues: ContextLookup[] = [{
  'ID': 0,
  'Name': 'Seed' //the global data coming from 'theron' (the Ron) role
}, {
  'ID': 2,
  'Name': 'Tenant' //uses platform identifier for capturing clientid/applicationid
}, {
  'ID': 2,
  'Name': 'Estimate' //tied to the estimateid
}];