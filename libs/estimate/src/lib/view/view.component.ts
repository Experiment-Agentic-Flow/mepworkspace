import { JobsFacade } from './../+state/jobs.facade';
import { Component, OnInit } from '@angular/core';
 

@Component({
  selector: 'mep-view',
  templateUrl: './view.component.html',
  // template: `
  //   <ul>
  //     <li *ngFor="let job of jobs$ | async">
  //       {{ job.id }} {{ job.name }} {{ job.estimatorname }}
  //     </li>
  //   </ul>
  // `,
  styleUrls: ['./view.component.scss']
})
export class ViewComponent implements OnInit {
  jobs$ = this.jobservice.allJob$;
  
  constructor(private jobservice: JobsFacade) {
    this.jobservice.loadAll();
   console.log('hello');
  }

  ngOnInit() {
  }

}
