import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContactUsBlockComponent } from './contact-us-block.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('ContactUsBlockComponent', () => {
  let component: ContactUsBlockComponent;
  let fixture: ComponentFixture<ContactUsBlockComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ContactUsBlockComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContactUsBlockComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
