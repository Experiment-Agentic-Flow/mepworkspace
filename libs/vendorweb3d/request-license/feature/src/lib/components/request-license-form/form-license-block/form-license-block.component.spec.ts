import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormLicenseBlockComponent } from './form-license-block.component';

describe('FormLicenseBlockComponent', () => {
  let component: FormLicenseBlockComponent;
  let fixture: ComponentFixture<FormLicenseBlockComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FormLicenseBlockComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FormLicenseBlockComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
