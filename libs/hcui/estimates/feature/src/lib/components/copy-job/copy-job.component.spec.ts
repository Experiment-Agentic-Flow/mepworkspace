import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CopyJobComponent } from './copy-job.component';
import { DevExtremeModule } from 'devextreme-angular';

describe('CopyJobComponent', () => {
  let component: CopyJobComponent;
  let fixture: ComponentFixture<CopyJobComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CopyJobComponent ],
      imports: [ FormsModule, ReactiveFormsModule, DevExtremeModule ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CopyJobComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('closePopup should emit on close', () => {
    spyOn(component.close, 'emit');
    component.closePopup();

    expect(component.close.emit).toHaveBeenCalled();
  });

  describe('onSubmit', () => {
    it('should emit if the form is valid', () => {
      spyOn(component.close, 'emit');
      spyOnProperty(component.copyJobForm, 'valid').and.returnValue(true);
      component.onSubmit();

      expect(component.close.emit).toHaveBeenCalled();
    });

    it('should NOT emit if the form is invalid', () => {
      spyOn(component.close, 'emit');
      spyOnProperty(component.copyJobForm, 'valid').and.returnValue(false);
      component.onSubmit();

      expect(component.close.emit).not.toHaveBeenCalled();
    });

    [true, false].forEach((value) => 
      it(`should make copyJobName as touched to trigger validation message either way (valid: ${value})`, () => {
      spyOn(component.copyJobName, 'markAsTouched');
      spyOnProperty(component.copyJobForm, 'valid').and.returnValue(value);
      component.onSubmit();

      expect(component.copyJobName.markAsTouched).toHaveBeenCalled();
    }));
  });

  it('onShowing() should reset the form each time the popup is open', () => {
    spyOn(component.copyJobForm, 'reset');
    component.onShowing();

    expect(component.copyJobForm.reset).toHaveBeenCalled();
  });
});
