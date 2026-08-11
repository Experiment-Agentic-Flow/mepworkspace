import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxDataGridModule, DxTooltipModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { VersionDrawingsLinkedGridExtensionMethods } from '../../configuration/version-drawings-linked-grid-extension-methods';
import { UnlinkDrawingsCellTemplateComponent } from './unlink-drawings-cell-template.component';

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-unlink-drawings-cell-template> </mep-unlink-drawings-cell-template>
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

describe('UnlinkDrawingsCellTemplateComponent', () => {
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
      ],
      declarations: [UnlinkDrawingsCellTemplateComponent, DxTemplateTestDoubleDirective, WrapperComponent],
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

  it('should show the unlink button if cell data showUnlinkButton is true', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.extensionMethods = <VersionDrawingsLinkedGridExtensionMethods>{
      unlinkDrawingsClicked: () => {},
    };
    const component = fixture.componentInstance;
    const dataSourceRow = { showUnlinkButton: true };
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'showUnlinkButton',
        name: 'unlink',
        cellTemplate: 'unlinkDrawingsCellTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const unlinkButton = fixture.debugElement.nativeElement.querySelector('#unlinkDrawingButton') as HTMLDivElement;

    expect(unlinkButton).toBeTruthy();
  }));

  it('should not show the link button if cell data showLinkButton is false', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.extensionMethods = <VersionDrawingsLinkedGridExtensionMethods>{
      unlinkDrawingsClicked: () => {},
    };
    const component = fixture.componentInstance;
    const dataSourceRow = { showLinkButton: false };
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'showUnlinkButton',
        name: 'link',
        cellTemplate: 'unlinkDrawingsCellTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const unlinkButton = fixture.debugElement.nativeElement.querySelector('#unlinkDrawingButton') as HTMLDivElement;

    expect(unlinkButton).toBeFalsy();
  }));

  describe('unlinkDrawingsClicked', () => {
    it('should call the unlinkDrawingsClicked extension method when the button is clicked ', fakeAsync(() => {
      const fixture = TestBed.createComponent(UnlinkDrawingsCellTemplateComponent);
      fixture.componentInstance.extensionMethods = <VersionDrawingsLinkedGridExtensionMethods>{
        unlinkDrawingsClicked: () => {},
      };
      const component = fixture.componentInstance;
      jest.spyOn(<any>component.extensionMethods, 'unlinkDrawingsClicked');

      component.unlinkDrawingsClicked({});

      expect(component.extensionMethods.unlinkDrawingsClicked).toHaveBeenCalled();
    }));
  });
});
