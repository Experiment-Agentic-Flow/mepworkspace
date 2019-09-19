
import { Component, OnInit, Output, EventEmitter, Input, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'mep-apierror',
  templateUrl: './apierror.component.html',
  styleUrls: ['./apierror.component.scss']
})
export class ApierrorComponent implements OnInit {
  paramObj = {};
  errorText: string;
  errorTextRefined: any;
 
  @ViewChild('divID', { read: ElementRef, static: true })
  divID: ElementRef
 
  constructor(private route: ActivatedRoute) {

  }

  ngOnInit() {
    if (this.route.queryParamMap) {
      this.route.queryParamMap.subscribe(params => {
        this.paramObj = { ...params.keys, ...params };

        if (this.paramObj["params"] && this.paramObj["params"]["errorMessage"]) {
          this.errorText = this.paramObj["params"]["errorMessage"];
          const errorTextParse = JSON.parse(this.errorText);

          this.errorTextRefined = '<ul><li><b><font color="red">Something went wrong</b>:  ' + errorTextParse.payload.customText + '</font></li><li><b>'
            + 'Error Message Returned</b>:  ' + errorTextParse.payload.error + '</li><li><b>'
            + 'Error Type</b>:  ' + errorTextParse.type + '</li></ul>'
            this.divID.nativeElement.innerHTML = this.errorTextRefined;   
        }
      });
    }
  }



}
