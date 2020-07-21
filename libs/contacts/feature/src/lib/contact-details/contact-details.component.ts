import { Component, OnInit } from '@angular/core';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';

@Component({
  selector: 'mep-contact-details',
  templateUrl: './contact-details.component.html',
  styleUrls: ['./contact-details.component.scss']
})
export class ContactDetailsComponent implements OnInit {
  contactForm: FormGroup;

  constructor(private formBuilder: FormBuilder) { }
  
  ngOnInit() {
      this.contactForm = this.formBuilder.group({
          firstName: '',
          lastName: ['', [Validators.required]],
          email: '',
          company: ''
      });
  }

  onSubmit() {
      console.log(this.contactForm.value);
  }
}