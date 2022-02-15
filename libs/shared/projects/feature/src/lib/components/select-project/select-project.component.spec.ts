import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { DialogRef } from '@ngneat/dialog';
import { SelectProjectComponent } from './select-project.component';

describe('SelectProjectComponent', () => {
  let component: SelectProjectComponent;
  let fixture: ComponentFixture<SelectProjectComponent>;
  const formBuilder: FormBuilder = new FormBuilder();

  const dialogRefStub = {
    close() {},
    data: { selectProjectInput: '' },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SelectProjectComponent],
      providers: [
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: DialogRef, useFactory: () => dialogRefStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectProjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should close request connection dialog when the user cancels form', () => {
    const dialogRefSpy = spyOn(dialogRefStub, 'close');

    component.onCancelForm();

    expect(dialogRefSpy).toHaveBeenCalled();
  });
});
