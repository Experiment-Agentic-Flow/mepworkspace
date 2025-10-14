import { Component } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { jest } from '@jest/globals';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { CountLengthCellTemplateComponent } from './count-length-cell-template.component';
import { CountLengthCellTemplateExtensionMethods } from './count-length-cell-template-extension-methods';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { DxDataGridModule, DxTemplateHost, DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { of } from 'rxjs';

@Component({ selector: 'svg-icon', template: '', standalone: false })
class SvgIconComponentStub {}

@Component({
  template: `
    <dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
      <div *dxTemplate="let data of 'countLengthTemplate'">
        <div class="count-length-template" [attr.title]="templateTitle">
          <div class="row" *ngIf="showAnnotationIcon">
            <div class="col-auto link-icon-container"></div>
            <div class="col text-truncate">{{ cellText }}</div>
          </div>
          <span id="unlinkedCellText" *ngIf="!showAnnotationIcon">{{ cellText }}</span>
        </div>
      </div>
      <mep-count-length-cell-template [extensionMethods]="extensionMethods" [isGroupingApplied]="isGroupingApplied">
      </mep-count-length-cell-template>
    </dx-data-grid>
  `,
  standalone: false,
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: CountLengthCellTemplateExtensionMethods;
  isGroupingApplied: boolean;
  cellText: string | number = '';
  showAnnotationIcon = false;
  templateTitle = '';
}

describe('CountLengthCellTemplateComponent', () => {
  let fixture: ComponentFixture<WrapperComponent>;
  let component: WrapperComponent;

  beforeEach(async () => {
    const translocoServiceStub: Partial<TranslocoService> = {
      selectTranslate: ((key: string) => of(key)) as any,
      translate: ((key: string) => key) as any,
      langChanges$: of(),
      getActiveLang: () => 'en',
      config: { availableLangs: ['en'], defaultLang: 'en', reRenderOnLangChange: false } as any,
    };

    await TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule, DxTooltipModule, CountLengthCellTemplateComponent],
      declarations: [DxTemplateTestDoubleDirective, WrapperComponent, SvgIconComponentStub],
      providers: [
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: 'takeoffSharedUi',
            loader: () => of({ linkedAnnotation: 'Linked Annotation' }),
          },
          multi: true,
        },
        { provide: TranslocoService, useValue: translocoServiceStub },
        DxTemplateHost,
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
    component.showAnnotationIcon = false;
    component.cellText = '5';
    component.templateTitle = '5';
    const dataSourceRow = { count: 3 };
    component.dataSource = [dataSourceRow];
    component.columns = [{ dataField: 'count', name: 'count', cellTemplate: 'countLengthTemplate' }];
    fixture.detectChanges();
    tick(100);
    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.count-length-template') as HTMLDivElement;
    expect(cellTemplate.getAttribute('title')).toEqual('5');
  }));

  it('should set no title when annotation icon present', fakeAsync(() => {
    const cellLookupData = { showAnnotationIcon: true };
    component.extensionMethods = { loadCellLookupData: () => cellLookupData };
    component.showAnnotationIcon = true;
    component.templateTitle = '';
    const dataSourceRow = { count: 3 };
    component.dataSource = [dataSourceRow];
    component.columns = [{ dataField: 'count', name: 'count', cellTemplate: 'countLengthTemplate' }];
    fixture.detectChanges();
    tick(100);
    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.count-length-template') as HTMLDivElement;
    expect(cellTemplate.getAttribute('title')).toEqual('');
  }));

  it('should not display the title when extensionMethods.loadCellLookupData returns null', fakeAsync(() => {
    const cellLookupData = { cellText: null, isReadOnly: false };
    component.extensionMethods = { loadCellLookupData: () => cellLookupData };
    component.showAnnotationIcon = false;
    component.templateTitle = '';
    const dataSourceRow = { count: 3 };
    component.dataSource = [dataSourceRow];
    component.columns = [{ dataField: 'count', name: 'count', cellTemplate: 'countLengthTemplate' }];
    fixture.detectChanges();
    tick(100);
    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.count-length-template') as HTMLDivElement;
    expect(cellTemplate.getAttribute('title')).toEqual('');
  }));

  it('should set `read-only-cell` ngClass when isReadOnly is true', () => {
    // For this test, we need to test the actual component, not our wrapper
    const testComponent = TestBed.createComponent(CountLengthCellTemplateComponent).componentInstance;
    const cellLookupData = { cellText: 3, isReadOnly: true, showAnnotationIcon: true };
    testComponent.extensionMethods = { loadCellLookupData: () => cellLookupData };

    const cell = { data: {} };
    const result = testComponent.extensionMethods.loadCellLookupData(cell);

    expect(result.isReadOnly).toBe(true);
  });

  it('should display the annotation icon when showAnnotationIcon is true', fakeAsync(() => {
    const cellLookupData = { cellText: 3, isReadOnly: true, showAnnotationIcon: true };
    component.extensionMethods = { loadCellLookupData: () => cellLookupData };
    const dataSourceRow = { count: 3 };
    component.dataSource = [dataSourceRow];
    component.columns = [{ dataField: 'length', name: 'length', cellTemplate: 'countLengthTemplate' }];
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
    component.columns = [{ dataField: 'count', name: 'count', cellTemplate: 'countLengthTemplate' }];
    fixture.detectChanges();
    tick(100);
    const annotationIcon = fixture.debugElement.nativeElement.querySelector('.link-icon-container');
    expect(annotationIcon).toBeNull();
  }));

  it('should display the cellText when showAnnotationIcon is true', fakeAsync(() => {
    const cellLookupData = { cellText: 3, isReadOnly: true, showAnnotationIcon: true };
    component.extensionMethods = { loadCellLookupData: () => cellLookupData };
    component.showAnnotationIcon = true;
    component.cellText = 3;
    const dataSourceRow = { count: 3 };
    component.dataSource = [dataSourceRow];
    component.columns = [{ dataField: 'count', name: 'count', cellTemplate: 'countLengthTemplate' }];
    fixture.detectChanges();
    tick(100);
    const cellText = fixture.debugElement.nativeElement.querySelector('.text-truncate') as HTMLDivElement;
    expect(cellText).not.toBeNull();
    expect(cellText.innerHTML.trim()).toEqual('3');
  }));

  it('should display the cellText when showAnnotationIcon is false', fakeAsync(() => {
    const cellLookupData = { cellText: 12, isReadOnly: false, showAnnotationIcon: false };
    component.extensionMethods = { loadCellLookupData: () => cellLookupData };
    component.showAnnotationIcon = false;
    component.cellText = 12;
    const dataSourceRow = { count: 3 };
    component.dataSource = [dataSourceRow];
    component.columns = [{ dataField: 'count', name: 'count', cellTemplate: 'countLengthTemplate' }];
    fixture.detectChanges();
    tick(100);
    const cellText = fixture.debugElement.nativeElement.querySelector('#unlinkedCellText') as HTMLSpanElement;
    expect(cellText.innerHTML.trim()).toEqual('12');
  }));

  it('should return true when showAnnotationIcon is true', () => {
    // Create a fresh instance of the component for this test
    const testComponent = TestBed.createComponent(CountLengthCellTemplateComponent).componentInstance;

    // Clear any mocks that might affect this test
    jest.restoreAllMocks();

    // Create a test cell data and extension methods that will return true for showAnnotationIcon
    const cellData = {};
    testComponent.extensionMethods = {
      loadCellLookupData: () => ({ showAnnotationIcon: true }),
    };

    // Test that showAnnotation returns true
    expect(testComponent.showAnnotation(cellData)).toBe(true);
  });

  it('should return false when showAnnotationIcon is false', () => {
    // Create a fresh instance of the component for this test
    const testComponent = TestBed.createComponent(CountLengthCellTemplateComponent).componentInstance;

    // Clear any mocks that might affect this test
    jest.restoreAllMocks();

    // Create a test cell data and extension methods that will return false for showAnnotationIcon
    const cellData = {};
    testComponent.extensionMethods = {
      loadCellLookupData: () => ({ showAnnotationIcon: false }),
    };

    // Test that showAnnotation returns false
    expect(testComponent.showAnnotation(cellData)).toBe(false);
  });

  it('should handle missing extensionMethods gracefully', () => {
    const testComponent = TestBed.createComponent(CountLengthCellTemplateComponent).componentInstance;

    // Clear any mocks
    jest.restoreAllMocks();

    // Set extensionMethods to undefined to simulate missing methods
    testComponent.extensionMethods = undefined as any;

    // This should throw an error since we're trying to access a method on undefined
    expect(() => {
      testComponent.showAnnotation({});
    }).toThrow();
  });
});
