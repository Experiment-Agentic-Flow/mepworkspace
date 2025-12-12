import { Component } from '@angular/core';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import {
  MEPExtensionMethods,
  SharedUserInterfaceMepGridModule,
  greenCellNotificationOption,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { LaborCellTemplateComponent } from './labor-cell-template.component';
import { TranslocoTestingModule } from '@jsverse/transloco';

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column dataField="labor" caption="Labor" cellTemplate="laborCellTemplate"></dxi-column>
    <mep-labor-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-labor-cell-template>
  </dx-data-grid>`,
  standalone: false
})
class WrapperComponent {
  dataSource = [
    {
      labor: 1.35,
    },
  ];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean = false;
}

describe('LaborCellTemplateComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DxDataGridModule,
        DxTemplateModule,
        SharedUserInterfaceMepGridModule,
        LaborCellTemplateComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [WrapperComponent],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set appropriate notification options', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.extensionMethods = { showCellNotification: () => greenCellNotificationOption() };
    fixture.detectChanges();
    tick(100);

    const gridElement = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper');
    expect(gridElement).toBeTruthy();
  }));

  it('should have data test tags for notification cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('labor');
  }));

  it('should show tooltip for notification cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.title).toEqual('1.35');
  }));

  describe('isCellManuallyChanged', () => {
    it('should add cell manually changed class if cell value manually changed and grouping not applied', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.extensionMethods = { isCellManuallyChanged: () => true };
      component.isGroupingApplied = false;
      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.classList).toContain('cell-value-manually-changed');
    }));

    it('should add not cell manually changed class if grouping applied eventhough cell value manually changed', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.extensionMethods = { isCellManuallyChanged: () => true };
      component.isGroupingApplied = true;
      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.classList).not.toContain('cell-value-manually-changed');
    }));

    it('should add not cell manually changed class if cell value is not manually changed', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.extensionMethods = { isCellManuallyChanged: () => false };
      component.isGroupingApplied = false;
      fixture.detectChanges();
      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.classList).not.toContain('cell-value-manually-changed');
    }));
  });
});
