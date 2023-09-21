import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxNumberBoxComponent } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';
import { CustomFieldWrapperComponent } from './custom-wrapper.component';
import { By } from '@angular/platform-browser';
import { FieldWrapper, FormlyFormOptions } from '@ngx-formly/core';

describe('MepDynamicFormComponent', () => {
  let component: CustomFieldWrapperComponent;
  let fixture: ComponentFixture<CustomFieldWrapperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        CustomFieldWrapperComponent,   
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CustomFieldWrapperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {   
    expect(component).toBeTruthy();
  });

  describe('Custom Wrapper Label', () => {    
    it('should set the label text to the value in the props label fiels on the base class', () => {    
      spyOnProperty(component, "props").and.returnValue({
        label: "test label"
      });
      fixture.detectChanges();
      const label = fixture.debugElement.query(By.css('.theme-input-label.dimension-label.inline'));

      expect(label.nativeElement.textContent.trim()).toEqual("test label");
    });
  });
});
