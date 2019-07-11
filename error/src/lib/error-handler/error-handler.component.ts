import { Component, OnInit } from '@angular/core';


@Component({
  selector: 'contentselectorworkspacenew-error-handler',
  templateUrl: './error-handler.component.html',
  styleUrls: ['./error-handler.component.scss']
})
export class ErrorHandlerComponent implements OnInit  {

  private typeOfToast = "error";
  private isToastVisible = true;
  private closeClick=false;
  constructor() { }
  onHiding (e) {
    e.cancel = true;
  }

  ngOnInit() {
    if(this.typeOfToast==="warning")
    {
      this.closeClick=true;
      console.log(this.closeClick)
    }
    else{
      console.log(this.closeClick);
    }
  }


}
