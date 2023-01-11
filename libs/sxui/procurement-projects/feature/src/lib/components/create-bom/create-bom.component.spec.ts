import { FormBuilder } from '@angular/forms';
import { DialogRef } from '@ngneat/dialog';
/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateBomComponent } from './create-bom.component';

describe('CreateBomComponent', () => {
  let component: CreateBomComponent;
  let fixture: ComponentFixture<CreateBomComponent>;

  const dialogRefStub = {
    close() {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreateBomComponent ],
      providers: [
        FormBuilder,
        { provide: DialogRef, useFactory: () => dialogRefStub },
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateBomComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
