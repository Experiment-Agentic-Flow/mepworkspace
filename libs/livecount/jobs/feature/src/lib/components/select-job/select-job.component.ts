import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'mep-select-job',
  templateUrl: './select-job.component.html',
  styleUrls: ['./select-job.component.scss'],
})
export class SelectJobComponent implements OnInit {
  subJobs = [
    { id: '1', name: 'Sub 1' },
    { id: '2', name: 'Sub 2' },
  ];
  constructor() {}

  ngOnInit(): void {}
}
