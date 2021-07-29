import { Component, Input, OnInit } from '@angular/core';
import { DialogRef } from '@ngneat/dialog';
import { Observable } from 'rxjs';
import { CustomDialogOptions } from '../../models/custom-dialog-options.model';

@Component({
  selector: 'mep-custom-dialog',
  templateUrl: './custom-dialog.component.html',
  styleUrls: ['./custom-dialog.component.scss']
})
export class CustomDialogComponent implements OnInit {

  constructor(public ref: DialogRef) { }

  ngOnInit(): void {
  }

  

}
