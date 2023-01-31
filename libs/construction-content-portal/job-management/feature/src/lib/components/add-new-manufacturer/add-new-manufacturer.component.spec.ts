import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { AddNewManufacturerComponent } from './add-new-manufacturer.component';

describe('AddNewManufacturerComponent', () => {
  let component: AddNewManufacturerComponent;
  let fixture: ComponentFixture<AddNewManufacturerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        RouterTestingModule,
        ReactiveFormsModule,
        HttpClientTestingModule
      ],
      declarations: [ AddNewManufacturerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddNewManufacturerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
