import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CommandBrokerService {

  constructor() {

  }

  processCommand(command) {
    //command switching logic goes here,
    //calls out to the respective facade and changes redux state
  }
}
