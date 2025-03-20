import { Component, Directive, Input } from '@angular/core';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import {
  MEPCellNotificationOptions,
  MEPExtensionMethods,
  greenCellNotificationOption,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { SummaryNotficationCellTemplateComponent } from './summary-notification-cell-template.component';

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column dataField="unitPrice" caption="Unit Price" cellTemplate="summaryNotificationTemplate"></dxi-column>
    <mep-summary-notification-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-summary-notification-cell-template>
  </dx-data-grid>`,
  standalone: false
})
class WrapperComponent {
  dataSource = [
    {
      unitPrice: 1.35,
    },
  ];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean = false;
}

let notificationOption: MEPCellNotificationOptions;

@Directive({
  selector: '[mepCellNotification]',
  exportAs: 'mepCellNotification',
  standalone: false
})
export class MEPCellNotificationDirective {
  @Input() set notificationOption(value: MEPCellNotificationOptions) {
    notificationOption = value;
  }
}

describe('SummaryNotficationCellTemplate', () => {
  beforeEach(async () => {
    notificationOption = undefined;
    await TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [WrapperComponent, SummaryNotficationCellTemplateComponent, MEPCellNotificationDirective],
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

    expect(notificationOption).toEqual(greenCellNotificationOption());
  }));

  it('should have data test tags for notification cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('unitPrice');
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
