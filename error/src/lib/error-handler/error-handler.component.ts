import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'contentselectorworkspacenew-error-handler',
  templateUrl: './error-handler.component.html',
  styleUrls: ['./error-handler.component.scss']
})
export class ErrorHandlerComponent  {

  private type = 'error';
  isToastVisible = true;
  constructor() { }

  

}
