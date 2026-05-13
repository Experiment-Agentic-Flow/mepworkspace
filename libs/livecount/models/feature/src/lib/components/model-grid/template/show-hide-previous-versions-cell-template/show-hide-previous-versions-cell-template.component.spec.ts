import { Component, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxDataGridModule } from 'devextreme-angular';
import { ShowHidePreviousVersionsCellTemplateComponent } from './show-hide-previous-versions-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-show-hide-previous-versions-cell-template></mep-show-hide-previous-versions-cell-template>
  </dx-data-grid>`,
  standalone: false,
})
class WrapperComponent {
  dataSource: any[] = [];
  columns: any[] = [];
}

describe('ShowHidePreviousVersionsCellTemplateComponent', () => {
  let component: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;

  const columns = [
    {
      dataField: 'previousVersions',
      name: 'previousVersions',
      cellTemplate: 'showHidePreviousVersionsCelltemplate',
    },
  ];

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
        DxTemplateTestDoubleDirective,
        WrapperComponent,
      ],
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

  it('should show the showPreviousVersions link when row is not expanded and has versions', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    component.dataSource = [{ versions: [{ versionNumber: 1 }], isVersionsRowExpanded: false }];
    component.columns = columns;

    fixture.detectChanges();
    tick(100);

    const showElement = fixture.debugElement.nativeElement.querySelector('#showPreviousVersions') as HTMLDivElement;
    const hideElement = fixture.debugElement.nativeElement.querySelector('#hidePreviousVersions') as HTMLDivElement;

    expect(showElement).toBeTruthy();
    expect(hideElement).toBeFalsy();
  }));

  it('should show the hidePreviousVersions link when row is expanded and has versions', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    component.dataSource = [{ versions: [{ versionNumber: 1 }], isVersionsRowExpanded: true }];
    component.columns = columns;

    fixture.detectChanges();
    tick(100);

    const showElement = fixture.debugElement.nativeElement.querySelector('#showPreviousVersions') as HTMLDivElement;
    const hideElement = fixture.debugElement.nativeElement.querySelector('#hidePreviousVersions') as HTMLDivElement;

    expect(showElement).toBeFalsy();
    expect(hideElement).toBeTruthy();
  }));

  it('should not show any text when model has no versions', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    component.dataSource = [{ versions: [], expanded: false }];
    component.columns = columns;

    fixture.detectChanges();
    tick(100);

    const showElement = fixture.debugElement.nativeElement.querySelector('#showPreviousVersions') as HTMLDivElement;
    const hideElement = fixture.debugElement.nativeElement.querySelector('#hidePreviousVersions') as HTMLDivElement;

    expect(showElement).toBeFalsy();
    expect(hideElement).toBeFalsy();
  }));
});
