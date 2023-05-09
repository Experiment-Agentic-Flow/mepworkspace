import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'mep-hvac-manage-dialog',
  templateUrl: './manage-dialog.component.html',
  styleUrls: ['./manage-dialog.component.scss']
})
export class ManageDialogComponent implements OnInit {
  @Input() data: any;

  constructor() { }

  ngOnInit() {
  }
}
