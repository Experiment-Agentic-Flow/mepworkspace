import { Component, Input, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { CustomDialogOptions } from '../../models/custom-dialog-options.model';

@Component({
  selector: 'mep-custom-dialog',
  templateUrl: './custom-dialog.component.html',
  styleUrls: ['./custom-dialog.component.scss']
})
export class CustomDialogComponent implements OnInit {


  @Input() dialogOptions: CustomDialogOptions;

  dialogVisible = false;

  constructor() { }

  ngOnInit(): void {
  }

  onModalHidden(e){
    this.dialogOptions = null;
    this.dialogVisible = false;
    
  }

}
