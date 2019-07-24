
import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'mep-apierror',
  templateUrl: './apierror.component.html',
  styleUrls: ['./apierror.component.scss']
})
export class ApierrorComponent implements OnInit {
  paramObj = {};
  errorText: string;
  constructor(private route: ActivatedRoute) 
    {
    
  }

  ngOnInit() { 
    if (this.route.queryParamMap) {
      this.route.queryParamMap.subscribe(params => {
        this.paramObj = { ...params.keys, ...params };

        if (this.paramObj["params"] && this.paramObj["params"]["errorMessage"]) {
          this.errorText = this.paramObj["params"]["errorMessage"];
          console.log ("errorMessage: " + this.errorText);
        }
      });
    }
  }

   

}
