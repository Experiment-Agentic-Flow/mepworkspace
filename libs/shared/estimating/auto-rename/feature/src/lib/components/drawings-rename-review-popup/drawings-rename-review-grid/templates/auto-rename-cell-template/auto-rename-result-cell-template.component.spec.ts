import { Component } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { DxDataGridModule, DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { AutoRenameResultCellTemplateComponent } from './auto-rename-result-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column
      dataField="extractedDrawingName"
      caption="Name Based On Search"
      cellTemplate="autoRenameResultCellTemplateComponent"
    ></dxi-column>
    <mep-auto-rename-result-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-auto-rename-result-cell-template>
  </dx-data-grid> `,
})
class WrapperComponent {
  dataSource = [
    {
      extractedDrawingName: '',
    },
  ];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied = false;
}

describe('AutoRenameResultWrapperComponent', () => {
  let component: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule, DxTooltipModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [WrapperComponent, AutoRenameResultCellTemplateComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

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
    fixture.componentInstance.dataSource = [{ extractedDrawingName: 'extracted-drawing-name-1' }];
    fixture.detectChanges();
    tick(100);

    const templateElement = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(templateElement.title).toEqual('extracted-drawing-name-1');
  }));

  it('should show extracted drawing image', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.isGroupingApplied = false;
    fixture.componentInstance.extensionMethods = {};
    fixture.componentInstance.dataSource = [{ extractedDrawingName: 'extracted-drawing-name-1' }];
    fixture.detectChanges();
    tick(100);

    const extractedDrawingName = fixture.debugElement.nativeElement.querySelector(
      '.dx-template-wrapper div'
    ) as HTMLDivElement;

    expect(extractedDrawingName.innerText).toEqual('extracted-drawing-name-1');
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
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [AutoRenameResultCellTemplateComponent],
    }).compileComponents();
  }));

  it(`should edit cell when edit button clicked`, () => {
    const fixture = TestBed.createComponent(AutoRenameResultCellTemplateComponent);
    const component = fixture.componentInstance;
    const cell = {
      component: {
        editCell: jasmine.createSpy('editCell'),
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
