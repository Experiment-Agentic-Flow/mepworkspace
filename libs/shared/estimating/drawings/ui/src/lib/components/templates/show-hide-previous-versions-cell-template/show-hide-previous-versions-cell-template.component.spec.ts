import { Component, Pipe, PipeTransform, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxDataGridModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { ShowHidePreviousVersionsCellTemplateComponent } from './show-hide-previous-versions-cell-template.component';

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-show-hide-previous-versions-cell-template></mep-show-hide-previous-versions-cell-template>
  </dx-data-grid>`,
  standalone: false
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
}

@Pipe({
  name: 'transloco',
  standalone: false
})
class TranslocoStub implements PipeTransform {
  transform(value: any, ...args: any[]) {
    return value;
  }
}

describe('ShowHidePreviousVersionsCellTemplateComponent', () => {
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
      ],
      declarations: [
        ShowHidePreviousVersionsCellTemplateComponent,
        TranslocoStub,
        DxTemplateTestDoubleDirective,
        WrapperComponent,
      ],
      providers: [
        provideZoneChangeDetection()
      ]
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

  it('should show the show Previous Versions link if expanded is false', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const cellData = {
      previousVersions: {
        expanded: false,
        hasPreviousDrawings: true,
      },
    };

    const component = fixture.componentInstance;
    component.dataSource = [cellData];
    component.columns = [
      {
        dataField: 'previousVersions',
        name: 'previousVersions',
        cellTemplate: 'showHidePreviousVersionsCelltemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const showCellTemplate = fixture.debugElement.nativeElement.querySelector(
      '#showPreviousVersions'
    ) as HTMLDivElement;
    const hideCellTemplate = fixture.debugElement.nativeElement.querySelector(
      '#hidePreviousVersions'
    ) as HTMLDivElement;

    expect(showCellTemplate).toBeTruthy();
    expect(hideCellTemplate).toBeFalsy();
  }));

  it('should show the hide Previous Versions link if expanded is true', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const cellData = {
      previousVersions: {
        expanded: true,
        hasPreviousDrawings: true,
      },
    };

    const component = fixture.componentInstance;
    component.dataSource = [cellData];
    component.columns = [
      {
        dataField: 'previousVersions',
        name: 'previousVersions',
        cellTemplate: 'showHidePreviousVersionsCelltemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const showCellTemplate = fixture.debugElement.nativeElement.querySelector(
      '#showPreviousVersions'
    ) as HTMLDivElement;
    const hideCellTemplate = fixture.debugElement.nativeElement.querySelector(
      '#hidePreviousVersions'
    ) as HTMLDivElement;

    expect(showCellTemplate).toBeFalsy();
    expect(hideCellTemplate).toBeTruthy();
  }));

  it('should not show any text if hasPreviousDrawings is false', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const cellData = {
      previousVersions: {
        expanded: true,
        hasPreviousDrawings: false,
      },
    };

    const component = fixture.componentInstance;
    component.dataSource = [cellData];
    component.columns = [
      {
        dataField: 'previousVersions',
        name: 'previousVersions',
        cellTemplate: 'showHidePreviousVersionsCelltemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const showCellTemplate = fixture.debugElement.nativeElement.querySelector(
      '#showPreviousVersions'
    ) as HTMLDivElement;
    const hideCellTemplate = fixture.debugElement.nativeElement.querySelector(
      '#hidePreviousVersions'
    ) as HTMLDivElement;

    expect(showCellTemplate).toBeFalsy();
    expect(hideCellTemplate).toBeFalsy();
  }));
});
