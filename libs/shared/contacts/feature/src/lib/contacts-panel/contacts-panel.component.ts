import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';

@Component({
  selector: 'mep-contacts-panel',
  templateUrl: './contacts-panel.component.html',
  styleUrls: ['./contacts-panel.component.scss'],
})
export class ContactsPanelComponent implements OnInit {
  @Input('isPanelOpen') public isPanelOpen = false;
  @Output() public closeContactsPanel = new EventEmitter<any>();

  contactForm: FormGroup;

  constructor(private formBuilder: FormBuilder) {
    this.contactForm = this.formBuilder.group({
      id: [],
      firstName: [],
      lastName: [],
      email: [],
      company: [],
      address: [],
    });
  }

  ngOnInit(): void {}

  closePanel() {
    this.closeContactsPanel.emit('close');
  }
  onSubmit(): void {}
}
