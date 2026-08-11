import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { DrawingFullNamePipe } from '@hcworkspace/shared/estimating/drawings/ui';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxDataGridModule, DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { AutoRenameResultCellTemplateComponent } from './auto-rename-result-cell-template.component';

validateDevExtremeLicense();
@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column
      dataField="extractedDrawingName"
      caption="Name Based On Search"
      cellTemplate="autoRenameResultCellTemplateComponent"
    ></dxi-data-grid-column>
    <mep-auto-rename-result-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-auto-rename-result-cell-template>
  </dx-data-grid> `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {
  dataSource = [
    {
      extractedDrawingName: '',
      extractedNumberText: '',
    },
  ];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied = false;
}

describe('AutoRenameResultWrapperComponent', () => {
  let component: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;

  beforeEach(async () => {
    jest.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [
        DxDataGridModule,
        DxTemplateModule,
        DxTooltipModule,
        DrawingFullNamePipe,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [WrapperComponent, AutoRenameResultCellTemplateComponent],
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

  it('should show extracted drawing Image text as title', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.isGroupingApplied = false;
    fixture.componentInstance.extensionMethods = {};
    fixture.componentInstance.dataSource = [
      {
        extractedDrawingName: 'extracted-drawing-name-1',
        extractedNumberText: '123',
      },
    ];
    fixture.detectChanges();
    tick(100);

    const templateElement = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(templateElement.title).toEqual('extracted-drawing-name-1');
  }));

  it('should show extracted drawing image when both numberText and name are valid', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.isGroupingApplied = false;
    fixture.componentInstance.extensionMethods = {};
    fixture.componentInstance.dataSource = [
      {
        extractedDrawingName: 'extracted-drawing-name-1',
        extractedNumberText: '123',
      },
    ];
    fixture.detectChanges();
    tick(100);

    const extractedDrawingName = fixture.debugElement.nativeElement.querySelector(
      '.dx-template-wrapper div'
    ) as HTMLDivElement;

    expect(extractedDrawingName.textContent?.trim()).toEqual('123 - extracted-drawing-name-1');
  }));
  it('should show extracted drawing image when both numberText is null and name is valid', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.isGroupingApplied = false;
    fixture.componentInstance.extensionMethods = {};
    fixture.componentInstance.dataSource = [
      {
        extractedDrawingName: 'extracted-drawing-name-1',
        extractedNumberText: null,
      },
    ];
    fixture.detectChanges();
    tick(100);

    const extractedDrawingName = fixture.debugElement.nativeElement.querySelector(
      '.dx-template-wrapper div'
    ) as HTMLDivElement;

    expect(extractedDrawingName.textContent?.trim()).toEqual('extracted-drawing-name-1');
  }));

  it('should show name not detected image when extracted drawing image empty', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.isGroupingApplied = false;
    fixture.componentInstance.extensionMethods = {};
    fixture.detectChanges();
    tick(100);

    const nameNotDetectedImage = fixture.debugElement.nativeElement.querySelector(
      '.dx-template-wrapper img'
    ) as HTMLImageElement;

    expect(nameNotDetectedImage.src).toContain('auto-rename-name-not-detected.svg');
  }));
});

describe('ContractorActionsTemplateComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DrawingFullNamePipe],
      declarations: [AutoRenameResultCellTemplateComponent],
    }).compileComponents();
  });

  it(`should edit cell when edit button clicked`, () => {
    const fixture = TestBed.createComponent(AutoRenameResultCellTemplateComponent);
    const component = fixture.componentInstance;
    const cell = {
      component: {
        editCell: jest.fn().mockName('editCell'),
      },
      rowIndex: 0,
      column: {
        dataField: 'extractedDrawingName',
      },
    };

    component.onEditButtonClicked(cell);

    expect(cell.component.editCell).toHaveBeenCalledWith(0, 'extractedDrawingName');
  });
});
