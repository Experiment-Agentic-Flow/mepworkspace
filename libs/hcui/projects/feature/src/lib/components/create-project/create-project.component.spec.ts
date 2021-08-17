import { getDebugNode } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DevExtremeModule, DxPopupComponent } from 'devextreme-angular';

import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CreateProjectComponent } from './create-project.component';
import { using } from 'jasmine-test-cases';

describe('CreateProjectComponent', () => {
  let component: CreateProjectComponent;
  let fixture: ComponentFixture<CreateProjectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DevExtremeModule, FormsModule, ReactiveFormsModule, TranslocoTestingModule],
      declarations: [ CreateProjectComponent ],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        }
      ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateProjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('closePopup should emit and reset form', () => {
    spyOn(component.close, 'emit');
    spyOn(component.projectForm, 'reset');

    component.closePopUp();

    expect(component.close.emit).toHaveBeenCalled();
    expect(component.projectForm.reset).toHaveBeenCalled();
  });

  it('onShown should focus on projectNameInput nativeElement', () => {
    component.isPopUpVisible = true;
    fixture.detectChanges();

    const compiled = fixture.debugElement.nativeElement;
    const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
    const content: any = popupInstance.instance.content();

    const element = content.querySelector('#projectName');
    element.focus = jasmine.createSpy('focus');
    fixture.componentInstance.onShown();
    expect(element.focus).toHaveBeenCalled();
  });

  describe('submitForm', () => {

    using.cases(
      ['Enter', 'test', 1],
      ['Enter', 'projectDescription', 0],
      ['Backspace', 'projectDescription', 0],
      ['Backspace', 'test', 0]
    ).
    it('should call closePopUp [times] number of times',
      (keyPressed: string, focusId: string, times: number) => {
      const popSpy = spyOn(component, "closePopUp");
      const event = {key: keyPressed, target: {id: focusId}};

      component.submitForm(event);

      expect(popSpy).toHaveBeenCalledTimes(times);
    });
  });
});
