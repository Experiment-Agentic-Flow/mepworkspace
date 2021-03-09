import { Component, Directive, Input } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { MEPCellNotificationOptions, MEPExtensionMethods } from '@hcworkspace/hcui/shared/ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { SummaryPricingUpdateCellTemplateComponent } from './summary-pricing-update-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column dataField="unitPrice" caption="Unit Price" cellTemplate="summaryPricingUpdateCellTemplate"></dxi-column>
    <mep-summary-pricing-update-cell-template
      [extensionMethods]="extensionMethods"
    ></mep-summary-pricing-update-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [
    {
      unitPrice: 1.354,
    },
  ];
  extensionMethods: MEPExtensionMethods;
}

let showNotification: boolean;
let notificationOption: MEPCellNotificationOptions;

@Directive({
  selector: '[mepCellNotification]',
  exportAs: 'mepCellNotification',
})
export class MEPCellNotificationDirective {
  @Input() set showNotification(value: boolean) {
    showNotification = value;
  }
  @Input() set notificationOption(value: MEPCellNotificationOptions) {
    notificationOption = value;
  }
}

describe('SummaryPricingUpdateCellTemplateComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DxDataGridModule, DxTemplateModule],
        declarations: [WrapperComponent, SummaryPricingUpdateCellTemplateComponent, MEPCellNotificationDirective],
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should not show the notication icon if there is no extension method for show price update notification', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    expect(showNotification).toBeFalsy();
  }));

  it('should not show the notication icon if there is no updated price', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.extensionMethods = { showPricingUpdateNotification: () => false };
    fixture.detectChanges();
    tick(100);

    expect(showNotification).toBeFalsy();
  }));

  it('should show the notication icon if there is updated price', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.extensionMethods = { showPricingUpdateNotification: () => true };
    fixture.detectChanges();
    tick(100);

    expect(showNotification).toEqual(true);
    expect(notificationOption.iconImageUrl).toEqual('./assets/images/pricing_update.svg');
  }));

  it('should set the notication class if there is updated price', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.extensionMethods = { showPricingUpdateNotification: () => true };
    fixture.detectChanges();
    tick(100);

    expect(showNotification).toEqual(true);
    expect(notificationOption.notificationCssClass).toContain('pricing-update-notification');
  }));

  it('should show the notification icon left aligned if there is updated price', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.extensionMethods = { showPricingUpdateNotification: () => true };
    fixture.detectChanges();
    tick(100);

    expect(showNotification).toEqual(true);
    expect(notificationOption.iconPosition).toEqual('left');
  }));
});
