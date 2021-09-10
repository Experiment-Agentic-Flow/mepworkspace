import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmailInputComponent } from './email-input.component';

describe('EmailInputComponent', () => {
  let component: EmailInputComponent;
  let fixture: ComponentFixture<EmailInputComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EmailInputComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EmailInputComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onBlur()', () => {
    it('should update the emails value on the form to include the current searchTerm', () => {
      component.emailForm.value.emails = ["test@com", "existingValue@com"];

      component.emailSelect = <any>{searchTerm: "newemail@com" }
      component.onBlur(null);
    
      expect(component.emailForm.value.projectUsers).toEqual(["test@com", "existingValue@com","newemail@com"]);
    });

    it('should not update the projectUsers value on the project form to include the searchTerm if the search term is blank in the select control', () => {
      component.emailForm.value.emails = ["test@com", "existingValue@com"];

      component.emailSelect = <any>{searchTerm: "" }
      component.onBlur(null);
    
      expect(component.emailForm.value.projectUsers).toEqual(["test@com", "existingValue@com"]);
    });
  });
});
