import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FILE_GENERATION_WIZARD_STEPS } from '@hcworkspace/building-materials-publications/file-generation/model';
import { ExportParametersComponent } from './export-parameters.component';

describe('ExportParametersComponent', () => {
  let fixture: ComponentFixture<ExportParametersComponent>;
  let component: ExportParametersComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExportParametersComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ExportParametersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize title from wizard step metadata', () => {
    expect((component as any).title).toBe(FILE_GENERATION_WIZARD_STEPS.reviewExportParameters.label);
  });

  it('should render title in heading', () => {
    const titleElement = fixture.nativeElement.querySelector('.export-parameters-title');

    expect(titleElement?.textContent?.trim()).toBe(FILE_GENERATION_WIZARD_STEPS.reviewExportParameters.label);
  });
});
