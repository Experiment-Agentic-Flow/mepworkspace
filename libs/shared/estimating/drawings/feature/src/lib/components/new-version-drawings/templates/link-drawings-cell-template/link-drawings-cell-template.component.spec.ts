import { Component, Pipe, PipeTransform } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxDataGridModule, DxTooltipModule } from 'devextreme-angular';
import { LinkDrawingsCellTemplateComponent } from './link-drawings-cell-template.component';
import { NewVersionDrawingsGridExtensionMethods } from '../../configuration/new-version-drawings-grid-extension-methods';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-link-drawings-cell-template></mep-link-drawings-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
}

describe('LinkDrawingsCellTemplateComponent', () => {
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
      declarations: [LinkDrawingsCellTemplateComponent, DxTemplateTestDoubleDirective, WrapperComponent],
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

  it('should show the link button if cell data showLinkButton is true', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.extensionMethods = <NewVersionDrawingsGridExtensionMethods>{
      linkDrawingsClicked: () => {},
    };
    const component = fixture.componentInstance;
    const dataSourceRow = { showLinkButton: true };
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'showLinkButton',
        name: 'link',
        cellTemplate: 'linkDrawingsCellTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const linkButton = fixture.debugElement.nativeElement.querySelector('#linkDrawingButton') as HTMLDivElement;

    expect(linkButton).toBeTruthy();
  }));

  it('should not show the link button if cell data showLinkButton is false', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.extensionMethods = <NewVersionDrawingsGridExtensionMethods>{
      linkDrawingsClicked: () => {},
    };
    const component = fixture.componentInstance;
    const dataSourceRow = { showLinkButton: false };
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'showLinkButton',
        name: 'link',
        cellTemplate: 'linkDrawingsCellTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const linkButton = fixture.debugElement.nativeElement.querySelector('#linkDrawingButton') as HTMLDivElement;

    expect(linkButton).toBeFalsy();
  }));

  describe('linkDrawingsClicked', () => {
    it('should call the linkDrawingsClicked extension method when the button is clicked ', fakeAsync(() => {
      const fixture = TestBed.createComponent(LinkDrawingsCellTemplateComponent);
      fixture.componentInstance.extensionMethods = <NewVersionDrawingsGridExtensionMethods>{
        linkDrawingsClicked: () => {},
      };
      const component = fixture.componentInstance;
      spyOn(<any>component.extensionMethods, 'linkDrawingsClicked');

      component.linkDrawingsClicked({ id: '123', name: '123' });

      expect(component.extensionMethods.linkDrawingsClicked).toHaveBeenCalledWith({ data: { id: '123', name: '123' } });
    }));

    it('should set clicked to true to prevent double clicks', fakeAsync(() => {
      const fixture = TestBed.createComponent(LinkDrawingsCellTemplateComponent);
      fixture.componentInstance.extensionMethods = <NewVersionDrawingsGridExtensionMethods>{
        linkDrawingsClicked: () => {},
      };
      const component = fixture.componentInstance;

      component.linkDrawingsClicked({ id: '123', name: '123' });

      expect(component.clicked).toBeTrue();
    }));
  });
});
