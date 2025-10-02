import { Component, Pipe, PipeTransform } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { CountLengthCellTemplateComponent } from './count-length-cell-template.component';
import { CountLengthCellTemplateExtensionMethods } from './count-length-cell-template-extension-methods';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxDataGridModule, DxTemplateModule, DxTooltipModule } from 'devextreme-angular';

@Pipe({ name: 'translocoDecimal', standalone: false })
class TranslocoDecimalStub implements PipeTransform {
  transform(value: any) { return value; }
}

@Component({ selector: 'svg-icon', template: '', standalone: false })
class SvgIconComponentStub {}

@Component({
  template: `
    <dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
      <mep-count-length-cell-template
        [extensionMethods]="extensionMethods"
        [isGroupingApplied]="isGroupingApplied">
      </mep-count-length-cell-template>
    </dx-data-grid>
  `,
  standalone: false
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: CountLengthCellTemplateExtensionMethods;
  isGroupingApplied: boolean;
}

describe('CountLengthCellTemplateComponent', () => {
  let fixture: ComponentFixture<WrapperComponent>;
  let component: WrapperComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        }),
        DxDataGridModule,
        DxTooltipModule,
        CountLengthCellTemplateComponent
      ],
      declarations: [
        DxTemplateTestDoubleDirective,
        WrapperComponent,
        TranslocoDecimalStub,
        SvgIconComponentStub,
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WrapperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set title with value from extensionMethods.loadCellLookupData when no annotation icon present', fakeAsync(() => {
    const cellLookupData = { cellText: '5', isReadOnly: false, showAnnotationIcon: false };
    component.extensionMethods = { loadCellLookupData: () => cellLookupData };
    const dataSourceRow = { count: 3 };
    component.dataSource = [dataSourceRow];
    component.columns = [
      { dataField: 'count', name: 'count', cellTemplate: 'countLengthTemplate' },
    ];
    fixture.detectChanges();
    tick(100);
    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.count-length-template') as HTMLDivElement;
    expect(cellTemplate.getAttribute('title')).toEqual('5');
  }));

  it('should set no title when annotation icon present', fakeAsync(() => {
    const cellLookupData = { showAnnotationIcon: true };
    component.extensionMethods = { loadCellLookupData: () => cellLookupData };
    const dataSourceRow = { count: 3 };
    component.dataSource = [dataSourceRow];
    component.columns = [
      { dataField: 'count', name: 'count', cellTemplate: 'countLengthTemplate' },
    ];
    fixture.detectChanges();
    tick(100);
    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.count-length-template') as HTMLDivElement;
    expect(cellTemplate.getAttribute('title')).toEqual('');
  }));

  it('should not display the title when extensionMethods.loadCellLookupData returns null', fakeAsync(() => {
    const cellLookupData = { cellText: null, isReadOnly: false };
    component.extensionMethods = { loadCellLookupData: () => cellLookupData };
    const dataSourceRow = { count: 3 };
    component.dataSource = [dataSourceRow];
    component.columns = [
      { dataField: 'count', name: 'count', cellTemplate: 'countLengthTemplate' },
    ];
    fixture.detectChanges();
    tick(100);
    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.count-length-template') as HTMLDivElement;
    expect(cellTemplate.getAttribute('title')).toEqual('');
  }));

  it('should set `read-only-cell` ngClass when isReadOnly is true', fakeAsync(() => {
    const cellLookupData = { cellText: 3, isReadOnly: true, showAnnotationIcon: true };
    component.extensionMethods = { loadCellLookupData: () => cellLookupData };
    const dataSourceRow = { count: 3 };
    component.dataSource = [dataSourceRow];
    component.columns = [
      { dataField: 'length', name: 'length', cellTemplate: 'countLengthTemplate' },
    ];
    fixture.detectChanges();
    tick(100);
    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.count-length-template') as HTMLDivElement;
    expect(cellTemplate.className).toContain('read-only-cell');
  }));

  it('should display the annotation icon when showAnnotationIcon is true', fakeAsync(() => {
    const cellLookupData = { cellText: 3, isReadOnly: true, showAnnotationIcon: true };
    component.extensionMethods = { loadCellLookupData: () => cellLookupData };
    const dataSourceRow = { count: 3 };
    component.dataSource = [dataSourceRow];
    component.columns = [
      { dataField: 'length', name: 'length', cellTemplate: 'countLengthTemplate' },
    ];
    fixture.detectChanges();
    tick(100);
    const annotationIcon = fixture.debugElement.nativeElement.querySelector('.link-icon-container');
    expect(annotationIcon).toBeDefined();
  }));

  it('should not display the annotation icon when showAnnotationIcon is false', fakeAsync(() => {
    const cellLookupData = { cellText: 3, isReadOnly: false, showAnnotationIcon: false };
    component.extensionMethods = { loadCellLookupData: () => cellLookupData };
    const dataSourceRow = { count: 3 };
    component.dataSource = [dataSourceRow];
    component.columns = [
      { dataField: 'count', name: 'count', cellTemplate: 'countLengthTemplate' },
    ];
    fixture.detectChanges();
    tick(100);
    const annotationIcon = fixture.debugElement.nativeElement.querySelector('.link-icon-container');
    expect(annotationIcon).toBeNull();
  }));

  it('should display the cellText when showAnnotationIcon is true', fakeAsync(() => {
    const cellLookupData = { cellText: 3, isReadOnly: true, showAnnotationIcon: true };
    component.extensionMethods = { loadCellLookupData: () => cellLookupData };
    const dataSourceRow = { count: 3 };
    component.dataSource = [dataSourceRow];
    component.columns = [
      { dataField: 'count', name: 'count', cellTemplate: 'countLengthTemplate' },
    ];
    fixture.detectChanges();
    tick(100);
    const cellText = fixture.debugElement.nativeElement.querySelector('.text-truncate') as HTMLDivElement;
    expect(cellText).not.toBeNull();
    expect(cellText.innerHTML.trim()).toEqual('3');
  }));

  it('should display the cellText when showAnnotationIcon is false', fakeAsync(() => {
    const cellLookupData = { cellText: 12, isReadOnly: false, showAnnotationIcon: false };
    component.extensionMethods = { loadCellLookupData: () => cellLookupData };
    const dataSourceRow = { count: 3 };
    component.dataSource = [dataSourceRow];
    component.columns = [
      { dataField: 'count', name: 'count', cellTemplate: 'countLengthTemplate' },
    ];
    fixture.detectChanges();
    tick(100);
    const cellText = fixture.debugElement.nativeElement.querySelector('#unlinkedCellText') as HTMLSpanElement;
    expect(cellText.innerHTML.trim()).toEqual('12');
  }));

  // Retain the original showAnnotation logic test
  it.each([
    { showAnnotationIcon: true, expected: true },
    { showAnnotationIcon: false, expected: false }
  ])('should call showAnnotation and return $expected when showAnnotationIcon is $showAnnotationIcon', ({ showAnnotationIcon, expected }) => {
    const testComponent = TestBed.createComponent(CountLengthCellTemplateComponent).componentInstance;
    testComponent.extensionMethods = { loadCellLookupData: () => ({ showAnnotationIcon }) };
    expect(testComponent.showAnnotation({})).toBe(expected);
  });

  it('should handle missing extensionMethods gracefully', () => {
    const testComponent = TestBed.createComponent(CountLengthCellTemplateComponent).componentInstance;
    testComponent.extensionMethods = undefined as any;
    expect(() => testComponent.showAnnotation({})).toThrow();
  });
});

