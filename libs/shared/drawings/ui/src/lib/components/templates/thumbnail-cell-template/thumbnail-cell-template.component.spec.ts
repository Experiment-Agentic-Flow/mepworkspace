import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { ThumbnailCellTemplateComponent } from './thumbnail-cell-template.component';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { MockComponent, MockDirective } from 'ng-mocks';
import { DxDataGridModule } from 'devextreme-angular';
import { Component, Input, Pipe, PipeTransform } from '@angular/core';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-thumbnail-cell-template >
    </mep-thumbnail-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [];
  columns = [];    
}

@Pipe({ name: 'transloco' })
class TranslocoStub implements PipeTransform {
  transform(value: any, ...args: any[]) {
    return value;
  }
}

@Component({ selector: 'svg-icon', template: '' })
class SvgIconComponentStub {
  @Input() src;
  @Input() svgStyle;
}

describe('ThumbnailCellTemplateComponent', () => {
  let component: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DxDataGridModule],
      declarations: [
        ThumbnailCellTemplateComponent,
        TranslocoStub,
        DxTemplateTestDoubleDirective,
        WrapperComponent,
        MockDirective(SpinnerDirective),
        SvgIconComponentStub,     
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

  it('should apply transformation matrix to the thumbnail image when transformMatrix value is available', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const cellData = { 
      transformMatrix: {
        a: 1.4521995921818045,
        b: -0.038179240682081825,
        c: 0.03817924068208184,
        d: 1.4521995921818045,
        tx: -70.48335474991482,
        ty: 27.891807674424484,
      },
      imagePath: "test",
      thumbnailPath: "test thumbnail",
      rotation: 90
    };
   
    const component = fixture.componentInstance;
    component.dataSource = [cellData];
    component.columns = [
      {
        dataField: 'thumbnailPath',        
        name: 'thumb',
        cellTemplate: 'drawingThumbnailTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.thumbnail-path') as HTMLImageElement;

    console.log(cellTemplate.style);

    expect(cellTemplate.style.transform).toEqual("matrix(1.4522, -0.0381792, 0.0381792, 1.4522, 0, 0)");
  }));

  it('should not apply transformation matrix to the thumbnail image when transformMatrix value is "null" and instead apply the rotation', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const cellData = { 
      transformMatrix: null,
      imagePath: "test",
      thumbnailPath: "test thumbnail",
      rotation: 90
    };
   
    const component = fixture.componentInstance;
    component.dataSource = [cellData];
    component.columns = [
      {
        dataField: 'thumbnailPath',        
        name: 'thumb',
        cellTemplate: 'drawingThumbnailTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.thumbnail-path') as HTMLImageElement;

    console.log(cellTemplate.style);

    expect(cellTemplate.style.transform).toEqual("rotate(90deg)");
  }));

});
