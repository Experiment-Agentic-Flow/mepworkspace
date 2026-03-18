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
    const title = nativeElement.querySelector('.file-generation-header .title');
    const subtitle = nativeElement.querySelector('.file-generation-header .subtitle');

    expect(title?.textContent?.trim()).toBe('List of Files');
    expect(subtitle?.textContent?.trim()).toBe('5 files');
  });

  it('should show files grid content by default', () => {
    const noFilesCard = nativeElement.querySelector('.no-files-message');
    const fileGenerationContent = nativeElement.querySelector('.file-generation-content');
    const filesGrid = nativeElement.querySelector('mep-files-grid');

    expect(noFilesCard).toBeNull();
    expect(fileGenerationContent).toBeTruthy();
    expect(filesGrid).toBeTruthy();
  });

  it('should show the no files message when isEmptyFilesList is true', () => {
    (component as any).isEmptyFilesList = true;
    fixture.detectChanges();

    const noFilesTitle = nativeElement.querySelector('.no-files-message-titles .title');
    const noFilesSubtitle = nativeElement.querySelector('.no-files-message-titles .subtitle');
    const generateButton = nativeElement.querySelector('.no-files-message modus-wc-button');

    expect(noFilesTitle?.textContent?.trim()).toBe('No files yet');
    expect(noFilesSubtitle?.textContent?.trim()).toBe('Please generate new file');
    expect(generateButton?.textContent?.trim()).toBe('Generate New File');
  });

  it('should hide the no files message when isEmptyFilesList is false', () => {
    (component as any).isEmptyFilesList = false;
    fixture.detectChanges();

    const noFilesCard = nativeElement.querySelector('.no-files-message');
    const fileGenerationContent = nativeElement.querySelector('.file-generation-content');

    expect(noFilesCard).toBeNull();
    expect(fileGenerationContent).toBeTruthy();
  });

  it('should call openGenerateNewFileWizard when clicking generate button', () => {
    const openGenerateNewFileWizardSpy = jest.spyOn(component, 'openGenerateNewFileWizard');
    const generateButton = nativeElement.querySelector('.file-generation-actions modus-wc-button');

    generateButton?.dispatchEvent(new Event('click'));

    expect(openGenerateNewFileWizardSpy).toHaveBeenCalled();
  });
});
