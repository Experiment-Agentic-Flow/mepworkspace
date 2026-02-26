import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomFieldWrapperComponent } from './custom-wrapper.component';
import { By } from '@angular/platform-browser';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('CustomFieldWrapperComponent', () => {
  let component: CustomFieldWrapperComponent;
  let fixture: ComponentFixture<CustomFieldWrapperComponent>;

  beforeEach(() => {
     TestBed.configureTestingModule({
      declarations: [
        CustomFieldWrapperComponent,
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CustomFieldWrapperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Custom Wrapper Label', () => {
    it('should set the label text to the value in the props label fields on the base class', () => {
      jest.spyOn(component, "props",'get').mockReturnValue({
        label: "test label"
      });
      fixture.detectChanges();
      const label = fixture.debugElement.query(By.css('.theme-input-label'));

      expect(label.nativeElement.textContent.trim()).toEqual("test label");
    });
  });
});
