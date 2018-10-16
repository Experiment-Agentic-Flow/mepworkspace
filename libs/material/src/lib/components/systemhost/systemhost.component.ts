import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'mep-systemhost',
  templateUrl: './systemhost.component.html',
  styleUrls: ['./systemhost.component.scss']
})
export class SystemhostComponent implements OnInit {

  public isEdit = true;

  constructor() { }

  ngOnInit() {
  }

}
