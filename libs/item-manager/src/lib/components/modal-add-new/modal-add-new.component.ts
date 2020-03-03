import { Component, OnInit, Input, ViewEncapsulation } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'mep-modal-add-new',
  templateUrl: './modal-add-new.component.html',
  styleUrls: ['./modal-add-new.component.scss'],
  // encapsulation 'none' allows windowClass option to work in ngbootstrap modal
  encapsulation: ViewEncapsulation.None 
})
export class ModalAddNewComponent implements OnInit {

  @Input() createType;

  constructor(public activeModal: NgbActiveModal) { }

  ngOnInit() {
  }

}