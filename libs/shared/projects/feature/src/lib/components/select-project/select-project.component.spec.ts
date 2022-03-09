import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { DialogRef } from '@ngneat/dialog';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { EMPTY } from 'rxjs';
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
    const projectsFacadeStub = <any>{
      selectedProject$: EMPTY,
    };

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [SelectProjectComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: DialogRef, useFactory: () => dialogRefStub },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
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

  it('should close request connection dialog when the user clicks the Send button', () => {
    const dialogRefSpy = spyOn(dialogRefStub, 'close');
    const sendButton = fixture.debugElement.nativeElement.querySelector('#submitButton') as HTMLElement;

    sendButton.click();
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

    const titleLabel = fixture.debugElement.nativeElement.querySelector('#modalTitle') as HTMLHeadingElement;

    expect(titleLabel.innerText).toEqual('translated');
  });

  xit('should translate the project input label', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jasmine
      .createSpy('translate')
      .and.returnValue('')
      .withArgs('projects.selectProject', undefined, 'en')
      .and.returnValue('translated');

    const fixture = TestBed.createComponent(SelectProjectComponent);
    fixture.detectChanges();

    const projectLabel = fixture.debugElement.nativeElement.querySelector('#selectProjectLabel') as HTMLLabelElement;

    expect(projectLabel.innerText).toEqual('translated');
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

    const cancelButton = fixture.debugElement.nativeElement.querySelector('#cancelButton') as HTMLButtonElement;

    expect(cancelButton.innerText).toEqual('translated');
  });
});
