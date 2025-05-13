import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { DrawingFullNameCellTemplateComponent } from './drawing-full-name-cell-template.component';

validateDevExtremeLicense();

describe('DrawingFullNameCellTemplateComponent', () => {
  let component: DrawingFullNameCellTemplateComponent;
  let fixture: ComponentFixture<DrawingFullNameCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DrawingFullNameCellTemplateComponent],
      declarations: [DxTemplateTestDoubleDirective],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingFullNameCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display drawing full name with numberText', () => {
    const cell = { data: { numberText: 'A-123', name: 'Test Drawing' } };
    (component as any).cell = cell;
    fixture.detectChanges();
    const div = fixture.nativeElement.querySelector('div');
    expect(div.textContent.trim()).toBe('A-123 - Test Drawing');
  });

  it('should display drawing name if numberText is missing', () => {
    const cell = { data: { name: 'Test Drawing' } };
    (component as any).cell = cell;
    fixture.detectChanges();
    const div = fixture.nativeElement.querySelector('div');
    expect(div.textContent.trim()).toBe('Test Drawing');
  });

  it('should display empty string if drawing is null', () => {
    const cell = { data: null };
    (component as any).cell = cell;
    fixture.detectChanges();
    const div = fixture.nativeElement.querySelector('div');
    expect(div.textContent.trim()).toBe('');
  });

  it('should display empty string if data is undefined', () => {
    const cell = undefined;
    (component as any).cell = cell;
    fixture.detectChanges();
    const div = fixture.nativeElement.querySelector('div');
    expect(div.textContent.trim()).toBe('');
  });
});
