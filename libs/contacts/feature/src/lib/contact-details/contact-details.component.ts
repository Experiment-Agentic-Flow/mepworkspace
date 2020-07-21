import { Component, OnInit } from '@angular/core';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-contact-details',
  templateUrl: './contact-details.component.html',
  styleUrls: ['./contact-details.component.scss']
})
export class ContactDetailsComponent implements OnInit {
  contactForm: FormGroup;
  isChanged = false;

  constructor(private formBuilder: FormBuilder, private router: Router,private translocoService: TranslocoService) { }
  
  ngOnInit() {
      this.contactForm = this.formBuilder.group({
          firstName: '',
          lastName: ['', [Validators.required]],
          email: '',
          company: ''
      });
      
      this.contactForm.valueChanges.subscribe(selectedValue => {
        this.isChanged = true;     
      } )
  }

  onCancel() {  
    if ((this.isChanged === false) || 
      (this.isChanged === true && confirm(this.translocoService.translate('contacts.discardChanges')))) {
      this.router.navigate(['contacts']);
    }
  }

  onSubmit() {
      console.log(this.contactForm.value);
  }
}