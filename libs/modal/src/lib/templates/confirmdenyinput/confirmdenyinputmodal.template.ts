import { Component, OnInit } from '@angular/core';
import { ModalConfig, ModalRef } from '@hcworkspace/modal';

@Component({
  selector: 'modal-confirmdenyinput',
  templateUrl: './confirmdenyinputmodal.template.html',
  styleUrls: ['./confirmdenyinputmodal.template.scss']
})
export class ModalTemplateComponent implements OnInit {
  
  itemName: string;

  constructor(public data: ModalConfig, public modal: ModalRef) {
    this.itemName = (data as any).input;
  }

  ngOnInit(): void {
    
  }

  onClickClose() {
    this.modal.close(false);
  }

  onClickSubmit() {
    this.itemName = this.itemName.trim();
    this.modal.close(this.itemName);
  }

  onClose() {
    this.modal.close();
  }
}