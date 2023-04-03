import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'mep-hvac-edit-dialog',
  templateUrl: './edit-dialog.component.html',
  styleUrls: ['./edit-dialog.component.scss']
})
export class EditDialogComponent implements OnInit {
  @Input() data: any;

  constructor() { }

  ngOnInit() {
  }
}
