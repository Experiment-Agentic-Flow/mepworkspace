import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FILE_GENERATION_WIZARD_STEPS } from '@hcworkspace/building-materials-publications/file-generation/model';
import { SelectManufacturerComponent } from './select-manufacturer.component';

describe('SelectManufacturerComponent', () => {
  let fixture: ComponentFixture<SelectManufacturerComponent>;
  let component: SelectManufacturerComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectManufacturerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SelectManufacturerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize title from wizard step metadata', () => {
    expect((component as any).title).toBe(FILE_GENERATION_WIZARD_STEPS.selectManufacturer.label);
  });

  it('should render title in heading', () => {
    const titleElement = fixture.nativeElement.querySelector('.select-manufacturer-title');

    expect(titleElement?.textContent?.trim()).toBe(FILE_GENERATION_WIZARD_STEPS.selectManufacturer.label);
  });
});
