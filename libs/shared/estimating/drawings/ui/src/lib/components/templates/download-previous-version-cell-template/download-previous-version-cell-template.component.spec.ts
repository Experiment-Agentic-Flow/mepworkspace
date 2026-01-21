import { Component, Pipe, PipeTransform, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxDataGridModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { DownloadPreviousVersionCellTemplateComponent } from './download-previous-version-cell-template.component';

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-download-previous-version-cell-template> </mep-download-previous-version-cell-template>
  </dx-data-grid>`,
  standalone: false
})
class WrapperComponent {
  dataSource = [];
  columns = [];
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

describe('DownloadPreviousVersionCellTemplateComponent', () => {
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
        DownloadPreviousVersionCellTemplateComponent,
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

  it('should show the Download Previous Version Button', fakeAsync(() => {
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
        cellTemplate: 'downloadPreviousVersionCelltemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const showButton = fixture.debugElement.nativeElement.querySelector(
      '#downloadPreviousVersionButton'
    ) as HTMLDivElement;

    expect(showButton).toBeTruthy();
  }));
});
