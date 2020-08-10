import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ContactDetailsComponent } from './contact-details.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DxButtonModule } from 'devextreme-angular';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';

describe('ContactDetailsComponent', () => {
  let component: ContactDetailsComponent;
  let fixture: ComponentFixture<ContactDetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports:[
        TranslocoTestingModule,
        FormsModule,
        ReactiveFormsModule,
        DxButtonModule,
        RouterTestingModule
      ],
      declarations: [ ContactDetailsComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContactDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate back to contacts overview when nothing changed', () => {
    const router = TestBed.get(Router);
    spyOn(router, 'navigate');
    component.onCancel();
    expect(router.navigate).toHaveBeenCalledWith(['contacts']);
  });

  it('should navigate back to contacts overview when somthing changed and confirm discard the changes', () => {
    component.contactForm.patchValue({
      firstName:'__Test__'
    })
    fixture.detectChanges();
    spyOn(window, 'confirm').and.returnValue(true);

    const router = TestBed.get(Router);
    spyOn(router, 'navigate');
    component.onCancel();
    expect(router.navigate).toHaveBeenCalledWith(['contacts']);

  });

  it('should not navigate back to contacts overview when somthing changed and cancel discard changes', () => {
    component.contactForm.patchValue({
      firstName:'__Test__'
    })
    fixture.detectChanges();
    spyOn(window, 'confirm').and.returnValue(false);

    const router = TestBed.get(Router);
    spyOn(router, 'navigate');
    component.onCancel();
    expect(router.navigate).not.toHaveBeenCalled();;

  });

});