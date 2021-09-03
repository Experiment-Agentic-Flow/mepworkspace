import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmailChipsInputComponent } from './email-chips-input.component';

describe('EmailChipsInputComponent', () => {
  let component: EmailChipsInputComponent;
  let fixture: ComponentFixture<EmailChipsInputComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EmailChipsInputComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EmailChipsInputComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
