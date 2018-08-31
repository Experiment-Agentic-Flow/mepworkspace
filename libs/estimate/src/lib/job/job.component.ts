import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationStart } from '@angular/router';

@Component({
  selector: 'mep-job',
  templateUrl: './job.component.html',
  styleUrls: ['./job.component.scss']
})
export class JobComponent implements OnInit {
  constructor(private route: ActivatedRoute) { }

  ngOnInit() {
    this.route.params.subscribe(params => {
      // Run page initializer
    
    });
  }

}
