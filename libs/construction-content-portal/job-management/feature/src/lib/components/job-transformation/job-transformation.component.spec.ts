import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { custom } from 'devextreme/ui/dialog';
import { JobTransformationComponent } from './job-transformation.component';

describe('JobTransformationComponent', () => {
  let component: JobTransformationComponent;
  let fixture: ComponentFixture<JobTransformationComponent>;
  let confirmDialog = custom;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        RouterTestingModule,
        ReactiveFormsModule,
        HttpClientTestingModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.forRoot(),
      ],
      declarations: [JobTransformationComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();

    fixture = TestBed.createComponent(JobTransformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should download the sample file', () => {
    spyOn(component, 'downloadSourceFile').and.callThrough();
    component.downloadSourceFile();
    expect(component.downloadSourceFile).toHaveBeenCalled();
  });

  describe('canDeactivate Confirmation', () => {
    it('should close popup with confrimation Yes', () => {
      const confirmSpy = (component.dialogFns.custom = jasmine.createSpy('custom').and.callFake(() => {
        return {
          show: () => {
            return Promise.resolve(true);
          },
        };
      }));
      fixture.detectChanges();
      component.canDeactivate();

      const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
      expect(confirmSpy).toHaveBeenCalled();
      expect(dialogButtons[0].onClick(null)).toBeFalsy();
      expect(dialogButtons[1].elementAttr).toEqual({ class: 'modal-delete-button' });
      expect(dialogButtons[1].onClick(null)).toBeTruthy();

      const showFunc = {
        show: (): Promise<boolean> => {
          return Promise.resolve(true);
        },
      };
      confirmSpy.and.returnValue(showFunc);
      expect(component.canDeactivate).toBeTruthy();
    });

    it('should close popup with confrimation No', () => {
      const confirmSpy = (component.dialogFns.custom = jasmine.createSpy('custom').and.callFake(() => {
        return {
          show: () => {
            return Promise.resolve(false);
          },
        };
      }));
      fixture.detectChanges();
      component.canDeactivate();

      const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
      expect(confirmSpy).toHaveBeenCalled();
      expect(dialogButtons[0].onClick(null)).toBeFalsy();
      expect(dialogButtons[1].elementAttr).toEqual({ class: 'modal-delete-button' });
      expect(dialogButtons[1].onClick(null)).toBeTruthy();

      const showFunc = {
        show: (): Promise<boolean> => {
          return Promise.resolve(false);
        },
      };
      confirmSpy.and.returnValue(showFunc);
      expect(component.canDeactivate).toBeTruthy();
    });
  });
});
