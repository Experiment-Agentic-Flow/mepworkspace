import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { ToastService } from '@hcworkspace/utils-common';
import { DialogRef } from '@ngneat/dialog';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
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
      imports: [TranslocoTestingModule],
      declarations: [SelectProjectComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: DialogRef, useFactory: () => dialogRefStub },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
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
    const cancelButton = fixture.debugElement.nativeElement.querySelector('#cancelButton') as HTMLElement;

    cancelButton.click();
    fixture.detectChanges();

    expect(dialogRefSpy).toHaveBeenCalled();
  });

  it('should translate the title', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jasmine
      .createSpy('translate')
      .and.returnValue('')
      .withArgs('projects.selectProject', undefined, 'en')
      .and.returnValue('translated');

    const fixture = TestBed.createComponent(SelectProjectComponent);
    fixture.detectChanges();

    const titleLabel = fixture.debugElement.nativeElement.querySelector('#modalTitle') as HTMLElement;

    expect(titleLabel.innerText).toEqual('translated');
  });

  it('should translate the project input label', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jasmine
      .createSpy('translate')
      .and.returnValue('')
      .withArgs('projects.selectProject', undefined, 'en')
      .and.returnValue('translated');

    const fixture = TestBed.createComponent(SelectProjectComponent);
    fixture.detectChanges();

    const titleLabel = fixture.debugElement.nativeElement.querySelector('#selectProjectLabel') as HTMLElement;

    expect(titleLabel.innerText).toEqual('translated');
  });

  it('should translate the cancel button', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jasmine
      .createSpy('translate')
      .and.returnValue('')
      .withArgs('projects.cancel', undefined, 'en')
      .and.returnValue('translated');

    const fixture = TestBed.createComponent(SelectProjectComponent);
    fixture.detectChanges();

    const titleLabel = fixture.debugElement.nativeElement.querySelector('#cancelButton') as HTMLElement;

    expect(titleLabel.innerText).toEqual('translated');
  });
});
