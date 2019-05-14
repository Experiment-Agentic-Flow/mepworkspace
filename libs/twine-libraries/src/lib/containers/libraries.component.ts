import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'hcworkspace-libraries',
  templateUrl: './libraries.component.html',
  styleUrls: ['./libraries.component.scss']
})
export class LibrariesComponent implements OnInit {
  constructor() {}

  ngOnInit() {}
  get gridContainerHeight(): string {
    return window.document.body.clientHeight - 135 + 'px';
  }
}
