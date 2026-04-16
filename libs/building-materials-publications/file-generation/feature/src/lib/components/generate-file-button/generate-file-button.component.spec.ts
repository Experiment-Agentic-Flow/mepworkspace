import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { GenerateFileButtonComponent } from './generate-file-button.component';

describe('GenerateFileButtonComponent', () => {
  let component: GenerateFileButtonComponent;
  let fixture: ComponentFixture<GenerateFileButtonComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GenerateFileButtonComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(GenerateFileButtonComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate to file generation wizard when openGenerateNewFileWizard is called', () => {
    const navigateSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true);

    component.openGenerateNewFileWizard();

    expect(navigateSpy).toHaveBeenCalledWith(['/file-generation/wizard']);
  });

  it('should call openGenerateNewFileWizard when button is clicked', () => {
    const openWizardSpy = jest.spyOn(component, 'openGenerateNewFileWizard').mockImplementation(() => {});
    const button = fixture.nativeElement.querySelector('.generate-file-button') as HTMLElement;

    button.dispatchEvent(new CustomEvent('buttonClick'));

    expect(openWizardSpy).toHaveBeenCalled();
  });
});
