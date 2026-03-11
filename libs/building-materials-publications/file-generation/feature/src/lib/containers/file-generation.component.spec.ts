import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FileGenerationComponent } from './file-generation.component';

describe('FileGenerationComponent', () => {
  let component: FileGenerationComponent;
  let fixture: ComponentFixture<FileGenerationComponent>;
  let nativeElement: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FileGenerationComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FileGenerationComponent);
    component = fixture.componentInstance;
    nativeElement = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render page header content', () => {
    const title = nativeElement.querySelector('.file-generation-title');
    const subtitle = nativeElement.querySelector('.file-generation-subtitle');
    const generateButton = nativeElement.querySelector('modus-wc-button');

    expect(title?.textContent?.trim()).toBe('List of Files');
    expect(subtitle?.textContent?.trim()).toBe('View available generated files');
    expect(generateButton?.textContent?.trim()).toBe('Generate New File');
  });

  it('should show the no files message by default', () => {
    const noFilesTitle = nativeElement.querySelector('.no-files-message-title');
    const noFilesSubtitle = nativeElement.querySelector('.no-files-message-subtitle');

    expect(noFilesTitle?.textContent?.trim()).toBe('No files yet');
    expect(noFilesSubtitle?.textContent?.trim()).toBe('Please generate new file');
  });

  it('should hide the no files message when showNoFilesMessage is false', () => {
    (component as any).showNoFilesMessage = false;
    fixture.detectChanges();

    const noFilesCard = nativeElement.querySelector('.no-files-message');
    expect(noFilesCard).toBeNull();
  });

  it('should call openGenerateNewFileWizard when clicking generate button', () => {
    const openGenerateNewFileWizardSpy = jest.spyOn(component, 'openGenerateNewFileWizard');
    const generateButton = nativeElement.querySelector('modus-wc-button');

    generateButton?.dispatchEvent(new Event('click'));

    expect(openGenerateNewFileWizardSpy).toHaveBeenCalled();
  });
});
