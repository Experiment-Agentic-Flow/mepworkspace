import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ContactSelectDemoComponent } from './contact-select-demo.component';
import { Component, Input } from '@angular/core';
import { ContactsFacade } from '@hcworkspace/contacts/data-access';
import { of } from 'rxjs';

xdescribe('ContactSelectDemoComponent', () => {
  let component: ContactSelectDemoComponent;
  let fixture: ComponentFixture<ContactSelectDemoComponent>;

  const contactsFacadeStub = <any>{
    get contacts$() {
      return of();
    }
  };

  @Component({ selector: 'mep-contact-select', template: '' })
  class ContactSelectStubComponent {
    @Input() contacts$
  }
  
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ 
        ContactSelectDemoComponent,
        ContactSelectStubComponent
      ],
      providers: [
        { provide: ContactsFacade, useValue: contactsFacadeStub }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContactSelectDemoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
