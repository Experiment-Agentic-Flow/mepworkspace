import { Component, Directive, Input, Pipe, PipeTransform } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxDataGridModule, DxTemplateDirective, DxTemplateModule } from 'devextreme-angular';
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
      imports: [TranslocoTestingModule, DxDataGridModule, DxTemplateModule],
      declarations: [
        CountLengthCellTemplateComponent,
        DxTemplateDirective,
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

  [
    {
      name: 'count',
      measureType: ItemMeasureType.Count,
      quantity: 2,
    },
    {
      name: 'length',
      measureType: ItemMeasureType.Length,
      quantity: 3,
    },
  ].forEach((testcase) => {
    it('should set title with quantity value when getCellText returns the quantity', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      const dataSourceRow = {
        measureType: testcase.measureType,
        quantity: testcase.quantity,
      };
      component.dataSource = [dataSourceRow];
      component.columns = [
        {
          dataField: 'quantity',
          name: testcase.name,
          cellTemplate: 'countLengthTemplate',
        },
      ];

      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.count-length-template') as HTMLDivElement;

      expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0'); //rowIndex
      expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('quantity');
      expect(cellTemplate.attributes.getNamedItem('title').value).toEqual(dataSourceRow.quantity.toString());
    }));
  });

  it('should return assemblyCount if measureType is null and columnName is Count when getCellText is called', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const dataSourceRow = {
      measureType: null,
      assemblyCount: 10,
    };
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'quantity',
        name: 'count',
        cellTemplate: 'countLengthTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.count-length-template') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0'); //rowIndex
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('quantity');
    expect(cellTemplate.attributes.getNamedItem('title').value).toEqual(dataSourceRow.assemblyCount.toString());
  }));

  it('should return assemblyLength if measureType is null and columnName is Length when getCellText is called', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const dataSourceRow = {
      measureType: null,
      assemblyLength: 10,
    };
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'quantity',
        name: 'length',
        cellTemplate: 'countLengthTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.count-length-template') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0'); //rowIndex
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('quantity');
    expect(cellTemplate.attributes.getNamedItem('title').value).toEqual(dataSourceRow.assemblyLength.toString());
  }));

  [
    {
      name: 'count',
      measureType: ItemMeasureType.Length,
      quantity: 2,
    },
    {
      name: 'length',
      measureType: ItemMeasureType.Count,
      quantity: 3,
    },
  ].forEach((testcase) => {
    it('should not display the title when getCellText returns null', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      const dataSourceRow = {
        measureType: testcase.measureType,
        quantity: testcase.quantity,
      };
      component.dataSource = [dataSourceRow];
      component.columns = [
        {
          dataField: 'quantity',
          name: testcase.name,
          cellTemplate: 'countLengthTemplate',
        },
      ];

      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.count-length-template') as HTMLDivElement;

      expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0'); //rowIndex
      expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('quantity');
      expect(cellTemplate.attributes.getNamedItem('title').value).toEqual('null');
    }));
  });

  [
    {
      name: 'count',
      measureType: ItemMeasureType.Count,
      quantity: 2,
      annotationGroupId: 2,
    },
    {
      name: 'length',
      measureType: ItemMeasureType.Length,
      quantity: 3,
      annotationGroupId: 1,
    },
  ].forEach((testcase) => {
    it('should set `read-only-cell` ngClass when annotation exists', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      const dataSourceRow = {
        measureType: testcase.measureType,
        quantity: testcase.quantity,
        annotationGroupId: testcase.annotationGroupId,
      };
      component.dataSource = [dataSourceRow];
      component.columns = [
        {
          dataField: 'quantity',
          name: testcase.name,
          cellTemplate: 'countLengthTemplate',
        },
      ];

      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.count-length-template') as HTMLDivElement;

      expect(cellTemplate.attributes.getNamedItem('class').value).toContain('read-only-cell');
    }));
  });

  [
    {
      name: 'count',
      measureType: ItemMeasureType.Count,
      quantity: 2,
      annotationGroupId: 2,
    },
    {
      name: 'length',
      measureType: ItemMeasureType.Length,
      quantity: 3,
      annotationGroupId: 1,
    },
    {
      name: 'count',
      assemblyType: AssemblyType.Count,
      assemblyLength: 0,
      assemblyCount: 2,
      annotationGroupId: 1,
      isAssembly: true,
    },
    {
      name: 'length',
      assemblyType: AssemblyType.Length,
      assemblyLength: 3,
      assemblyCount: 0,
      annotationGroupId: 2,
      isAssembly: true,
    },
    {
      name: 'length',
      assemblyType: AssemblyType.LengthAndCount,
      assemblyLength: 3,
      assemblyCount: 2,
      annotationGroupId: 2,
      isAssembly: true,
    },
  ].forEach((testcase) => {
    it('should display the annotation icon when annotation group id exists and and showAnnotationIcon is true', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      const dataSourceRow = {
        measureType: testcase.measureType,
        quantity: testcase.quantity,
        annotationGroupId: testcase.annotationGroupId,
        assemblyType: testcase.assemblyType,
        assemblyCount: testcase.assemblyCount,
        assemblyLength: testcase.assemblyLength,
        isAssembly: testcase.isAssembly
      };
      component.dataSource = [dataSourceRow];
      component.columns = [
        {
          dataField: 'quantity',
          name: testcase.name,
          cellTemplate: 'countLengthTemplate',
        },
      ];

      fixture.detectChanges();
      tick(100);

      const annotationIcon = fixture.debugElement.nativeElement.querySelector('#annotationIcon') as HTMLDivElement;

      expect(annotationIcon.attributes.getNamedItem('tooltipclass').value).toContain('count-length-floating-tooltip');
      expect(annotationIcon).toBeDefined();
    }));
  });

  [
    {
      name: 'count',
      measureType: ItemMeasureType.Length,
      quantity: 2,
      annotationGroupId: null,
    },
    {
      name: 'length',
      measureType: ItemMeasureType.Count,
      quantity: 3,
      annotationGroupId: null,
    },
    {
      name: 'length',
      assemblyType: AssemblyType.Count,
      assemblyLength: 0,
      assemblyCount: 2,
      isAssembly: true,
      annotationGroupId: null,
    },
    {
      name: 'count',
      assemblyType: AssemblyType.Length,
      assemblyLength: 3,
      assemblyCount: 0,
      isAssembly: true,
      annotationGroupId: null,
    }, 
  ].forEach((testcase) => {
    it('should not display the annotation icon when annotation group id is null and showAnnotationIcon is false', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      const dataSourceRow = {
        measureType: testcase.measureType,
        quantity: testcase.quantity,
        annotationGroupId: testcase.annotationGroupId,
        assemblyType: testcase.assemblyType,
        assemblyCount: testcase.assemblyCount,
        assemblyLength: testcase.assemblyLength,
        isAssembly: testcase.isAssembly
      };
      component.dataSource = [dataSourceRow];
      component.columns = [
        {
          dataField: 'quantity',
          name: testcase.name,
          cellTemplate: 'countLengthTemplate',
        },
      ];

      fixture.detectChanges();
      tick(100);

      const annotationIcon = fixture.debugElement.nativeElement.querySelector('#annotationIcon') as HTMLDivElement;

      expect(annotationIcon).toBeNull();
    }));
  });

  [
    {
      name: 'length',
      measureType: ItemMeasureType.Count,
      quantity: 2,
      annotationGroupId: null,
    },
    {
      name: 'count',
      measureType: ItemMeasureType.Length,
      quantity: 3,
      annotationGroupId: null,
    },
    {
      name: 'length',
      assemblyType: AssemblyType.Count,
      assemblyLength: 0,
      assemblyCount: 2,
      annotationGroupId: null,
    },
    {
      name: 'count',
      assemblyType: AssemblyType.Length,
      assemblyLength: 3,
      assemblyCount: 0,
      annotationGroupId: null,
    },
  ].forEach((testcase) => {
    it('should set `read-only-cell` ngClass when ItemMeasureType is different from column name ', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      const dataSourceRow = {
        measureType: testcase.measureType,
        quantity: testcase.quantity,
        annotationGroupId: testcase.annotationGroupId,
        assemblyType: testcase.assemblyType,
        assemblyCount: testcase.assemblyCount,
        assemblyLength: testcase.assemblyLength
      };
      component.dataSource = [dataSourceRow];
      component.columns = [
        {
          dataField: 'quantity',
          name: testcase.name,
          cellTemplate: 'countLengthTemplate',
        },
      ];

      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.count-length-template') as HTMLDivElement;

      expect(cellTemplate.attributes.getNamedItem('class').value).toContain('read-only-cell');
    }));
  });

  [
    {
      name: 'count',
      measureType: ItemMeasureType.Count,
      quantity: 2,
      annotationGroupId: null,
    },
    {
      name: 'length',
      measureType: ItemMeasureType.Length,
      quantity: 3,
      annotationGroupId: null,
    },
    {
      name: 'count',
      assemblyType: AssemblyType.Count,
      assemblyLength: 0,
      assemblyCount: 2,
      annotationGroupId: null,
    },
    {
      name: 'length',
      assemblyType: AssemblyType.Length,
      assemblyLength: 3,
      assemblyCount: 0,
      annotationGroupId: null,
    },
  ].forEach((testcase) => {
    it('should not set `read-only-cell` ngClass when ItemMeasureType is the same with the column name ', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      const dataSourceRow = {
        measureType: testcase.measureType,
        quantity: testcase.quantity,
        annotationGroupId: testcase.annotationGroupId,
      };
      component.dataSource = [dataSourceRow];
      component.columns = [
        {
          dataField: 'quantity',
          name: testcase.name,
          cellTemplate: 'countLengthTemplate',
          assemblyType: testcase.assemblyType,
          assemblyCount: testcase.assemblyCount,
          assemblyLength: testcase.assemblyLength
        },
      ];

      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.count-length-template') as HTMLDivElement;

      expect(cellTemplate.attributes.getNamedItem('class').value).not.toContain('read-only-cell');
    }));
  });
});
