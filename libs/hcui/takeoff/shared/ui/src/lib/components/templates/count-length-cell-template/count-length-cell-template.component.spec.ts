import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CountLengthCellTemplateComponent } from './count-length-cell-template.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { CountLengthCellTemplateExtensionMethods } from './count-length-cell-template-extension-methods';

describe('CountLengthCellTemplateComponent (isolated)', () => {
  let fixture: ComponentFixture<CountLengthCellTemplateComponent>;
  let component: CountLengthCellTemplateComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CountLengthCellTemplateComponent,
        TranslocoTestingModule.forRoot({
          langs: { 'takeoffSharedUi/en': { linkedAnnotation: 'Linked Annotation' } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        })
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CountLengthCellTemplateComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call showAnnotation and return correct value', () => {
    component.extensionMethods = {
      loadCellLookupData: () => ({ showAnnotationIcon: true })
    } as CountLengthCellTemplateExtensionMethods;
    expect(component.showAnnotation({})).toBe(true);
  });

  it('should call showAnnotation and return false', () => {
    component.extensionMethods = {
      loadCellLookupData: () => ({ showAnnotationIcon: false })
    } as CountLengthCellTemplateExtensionMethods;
    expect(component.showAnnotation({})).toBe(false);
  });

  it('should call isCellManuallyChanged and return true', () => {
    component.isGroupingApplied = false;
    component.extensionMethods = {
      isCellManuallyChanged: () => true
    } as CountLengthCellTemplateExtensionMethods;
    expect(component.isCellManuallyChanged({})).toBe(true);
  });

  it('should call isCellManuallyChanged and return false if grouping', () => {
    component.isGroupingApplied = true;
    component.extensionMethods = {
      isCellManuallyChanged: () => true
    } as CountLengthCellTemplateExtensionMethods;
    expect(component.isCellManuallyChanged({})).toBe(false);
  });

  it('should handle missing extensionMethods gracefully', () => {
    component.extensionMethods = undefined as any;
    expect(() => component.showAnnotation({})).toThrow();
  });
});


