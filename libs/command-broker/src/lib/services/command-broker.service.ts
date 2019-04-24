import { Injectable } from '@angular/core';
import { HotkeysService } from 'angular2-hotkeys';

@Injectable({
  providedIn: 'root'
})
export class CommandBrokerService {

  constructor(private hotkeysService: HotkeysService) {

  }

  processCommand(command) {
    //command switching logic goes here,
    //calls out to the respective facade and changes redux state
  }
}
