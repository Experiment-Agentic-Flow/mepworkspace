import { Component, Directive, Input, Pipe, PipeTransform } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxDataGridModule } from 'devextreme-angular';
import { CountLengthCellTemplateComponent } from './count-length-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-count-length-cell-template [extensionMethods]="extensionMethods" [isGroupingApplied]="isGroupingApplied">
    </mep-count-length-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
}

@Pipe({ name: 'translocoDecimal' })
class TranslocoDecimalStub implements PipeTransform {
  transform(value: any, ...args: any[]) {
    return value;
  }
}

@Component({ selector: 'svg-icon', template: '' })
class SvgIconComponentStub {}

@Directive({
  selector: '[ngbTooltip]',
})
class MockNgbTooltip {
  @Input() ngbTooltip;
}

describe('CountLengthCellTemplateComponent', () => {
  let component: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, DxDataGridModule],
      declarations: [
        CountLengthCellTemplateComponent,
        DxTemplateTestDoubleDirective,
        WrapperComponent,
        TranslocoDecimalStub,
        SvgIconComponentStub,
        MockNgbTooltip,
      ],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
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


    it('should set title with value from getCellText', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      const dataSourceRow = {};
      component.dataSource = [dataSourceRow];
      component.columns = [
        {
          dataField: 'count',
          name: 'count',
          cellTemplate: 'countLengthTemplate',
        },
      ];
      const cellLookupData = { cellText: 5, isReadOnly: false };

      spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').and.returnValue(cellLookupData);

      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.count-length-template') as HTMLDivElement;

      expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0'); //rowIndex
      expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('count');
      expect(cellTemplate.attributes.getNamedItem('title').value).toEqual('5');
    }));



    it('should not display the title when getCellText returns null', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      const dataSourceRow = {};
      component.dataSource = [dataSourceRow];
      component.columns = [
        {
          dataField: 'count',
          name: 'count',
          cellTemplate: 'countLengthTemplate',
        },
      ];
      const cellLookupData = { cellText: null, isReadOnly: false };
      spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').and.returnValue(cellLookupData);

      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.count-length-template') as HTMLDivElement;

      expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0'); //rowIndex
      expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('count');
      expect(cellTemplate.attributes.getNamedItem('title').value).toEqual('null');
    }));


    it('should set `read-only-cell` ngClass when isReadOnly is true', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      const dataSourceRow = {};
      component.dataSource = [dataSourceRow];
      component.columns = [
        {
          dataField: 'length',
          name: 'length',
          cellTemplate: 'countLengthTemplate',
        },
      ];

      const cellLookupData = { cellText: 3, isReadOnly: true, showAnnotationIcon: true };
      spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').and.returnValue(cellLookupData);

      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.count-length-template') as HTMLDivElement;

      expect(cellTemplate.attributes.getNamedItem('class').value).toContain('read-only-cell');
    }));


    it('should display the annotation icon when showAnnotationIcon is true', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      const dataSourceRow = {};
      component.dataSource = [dataSourceRow];
      component.columns = [
        {
          dataField: 'length',
          name: 'length',
          cellTemplate: 'countLengthTemplate',
        },
      ];

      const cellLookupData = { cellText: 3, isReadOnly: true, showAnnotationIcon: true };
      spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').and.returnValue(cellLookupData);

      fixture.detectChanges();
      tick(100);

      const annotationIcon = fixture.debugElement.nativeElement.querySelector('#annotationIcon') as HTMLDivElement;

      expect(annotationIcon.attributes.getNamedItem('tooltipclass').value).toContain('count-length-floating-tooltip');
      expect(annotationIcon).toBeDefined();
    }));


    it('should not display the annotation icon when showAnnotationIcon is false', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      const dataSourceRow = {};
      component.dataSource = [dataSourceRow];
      component.columns = [
        {
          dataField: 'count',
          name: 'count',
          cellTemplate: 'countLengthTemplate',
        },
      ];

      const cellLookupData = { cellText: 3, isReadOnly: true, showAnnotationIcon: false };
      spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').and.returnValue(cellLookupData);

      fixture.detectChanges();
      tick(100);

      const annotationIcon = fixture.debugElement.nativeElement.querySelector('#annotationIcon') as HTMLDivElement;

      expect(annotationIcon).toBeNull();
    }));
});
