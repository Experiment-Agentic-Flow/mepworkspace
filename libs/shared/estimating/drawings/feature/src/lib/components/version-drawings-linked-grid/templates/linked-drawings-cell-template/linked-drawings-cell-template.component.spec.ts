import { Component, Pipe, PipeTransform } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxDataGridModule, DxTooltipModule } from 'devextreme-angular';
import { LinkedDrawingsCellTemplateComponent } from './linked-drawings-cell-template.component';
import { VersionDrawingsLinkedGridExtensionMethods } from '../../configuration/version-drawings-linked-grid-extension-methods';


@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-link-drawings-cell-template [extensionMethods]="extensionMethods" [isGroupingApplied]="isGroupingApplied">
    </mep-link-drawings-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
}

describe('LinkedDrawingsCellTemplateComponent', () => {
  let component: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        DxDataGridModule, DxTooltipModule
      ],
      declarations: [
        LinkedDrawingsCellTemplateComponent,
        DxTemplateTestDoubleDirective,
        WrapperComponent,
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

  it('should show the linkedDrawings', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);   
    const component = fixture.componentInstance;
    const dataSourceRow = {currentDrawing: { name: '123'}, newDrawing: { name: '456'}};
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'drawingNamesTooltip',
        name: 'linkedNames',
        cellTemplate: 'linkedDrawingsCellTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const linkedDrawings = fixture.debugElement.nativeElement.querySelector('#linkedDrawings') as HTMLDivElement;

    expect(linkedDrawings).toBeTruthy();
  }));
});
