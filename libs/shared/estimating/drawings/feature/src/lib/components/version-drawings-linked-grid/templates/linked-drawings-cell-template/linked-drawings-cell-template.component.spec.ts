import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxDataGridModule, DxTooltipModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { LinkedDrawingsCellTemplateComponent } from './linked-drawings-cell-template.component';
import { DrawingFullNamePipe } from '@hcworkspace/shared/estimating/drawings/ui';

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-link-drawings-cell-template></mep-link-drawings-cell-template>
  </dx-data-grid>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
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
          },
        }),
        DxDataGridModule,
        DxTooltipModule,
        DrawingFullNamePipe,
      ],
      declarations: [LinkedDrawingsCellTemplateComponent, DxTemplateTestDoubleDirective, WrapperComponent],
      providers: [provideZoneChangeDetection()],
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
    const dataSourceRow = { currentDrawing: { name: '123' }, newDrawing: { name: '456' } };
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

  it('should show the number text on textlinkedDrawings', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const dataSourceRow = {
      currentDrawing: { name: 'Name123', numberText: '123' },
      newDrawing: { name: 'Name456', numberText: '456' },
    };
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
    const drawingTextLineOne = fixture.debugElement.nativeElement.querySelector(
      '.drawing-text-line-one'
    ) as HTMLDivElement;
    expect(drawingTextLineOne).toBeTruthy();
    expect(drawingTextLineOne.textContent.trim()).toEqual('123 - Name123');
    const drawingTextLineTwo = fixture.debugElement.nativeElement.querySelector(
      '.drawing-text-line-two'
    ) as HTMLDivElement;
    expect(drawingTextLineTwo).toBeTruthy();
    expect(drawingTextLineTwo.textContent.trim()).toEqual('456 - Name456');
  }));

  it('should show the auto-linked arrow and apply auto-linked class when isAutoLinked is true', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const dataSourceRow = {
      currentDrawing: { name: 'Name123', numberText: '123' },
      newDrawing: { name: 'Name456', numberText: '456' },
      isAutoLinked: true,
    };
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

    const arrow = fixture.debugElement.nativeElement.querySelector('.auto-linked-arrow') as HTMLImageElement;
    expect(arrow).toBeTruthy();
    expect(arrow.src).toContain('arrow-autolink-icon.svg');

    const cell = fixture.debugElement.nativeElement.querySelector('.auto-linked') as HTMLElement;
    expect(cell).toBeTruthy();
  }));

  it('should show the standard arrow and not apply auto-linked class when isAutoLinked is false', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const dataSourceRow = {
      currentDrawing: { name: 'Name123', numberText: '123' },
      newDrawing: { name: 'Name456', numberText: '456' },
      isAutoLinked: false,
    };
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

    const autoLinkedArrow = fixture.debugElement.nativeElement.querySelector('.auto-linked-arrow') as HTMLImageElement;
    expect(autoLinkedArrow).toBeNull();

    const standardArrow = fixture.debugElement.nativeElement.querySelector('.image-container img') as HTMLImageElement;
    expect(standardArrow).toBeTruthy();
    expect(standardArrow.src).toContain('arrow-manuallink-icon.svg');

    const cell = fixture.debugElement.nativeElement.querySelector('.auto-linked') as HTMLElement;
    expect(cell).toBeNull();
  }));
});
