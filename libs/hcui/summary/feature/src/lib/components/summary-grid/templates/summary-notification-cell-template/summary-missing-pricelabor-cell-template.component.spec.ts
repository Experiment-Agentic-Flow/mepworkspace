import { Component, Directive, Input } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { MEPCellNotificationOptions, MEPExtensionMethods } from '@hcworkspace/hcui/shared/ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { SummaryMissingPriceLaborCellTemplateComponent } from './summary-missing-pricelabor-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column dataField="netPrice" caption="Net Price" cellTemplate="summaryMissingPriceLaborCellTemplate"></dxi-column>
    <mep-summary-missing-pricelabor-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-summary-missing-pricelabor-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [
    {
      netPrice: 1.354,
    },
  ];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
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

describe('SummaryMissingPriceLaborCellTemplateComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DxDataGridModule, DxTemplateModule],
        declarations: [WrapperComponent, SummaryMissingPriceLaborCellTemplateComponent, MEPCellNotificationDirective],
      }).compileComponents();

      showNotification = undefined;
      notificationOption = undefined;
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should bold cell text if net price value is manually changed and grouping not applied', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.isGroupingApplied = false;
    fixture.componentInstance.extensionMethods = { isCellManuallyChanged: () => true };
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.classList).toContain('cell-value-manually-changed');
  }));

  it('should not show the notication icon if there is no extension method for show missing price notification', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    expect(showNotification).toBeFalsy();
  }));

  it('should not show the notication icon if there is no missing price', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.extensionMethods = { showMissingNotification: () => false };
    fixture.detectChanges();
    tick(100);

    expect(showNotification).toBeFalsy();
  }));

  it('should show the notication icon if there is missing price', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.extensionMethods = { showMissingNotification: () => true };
    fixture.detectChanges();
    tick(100);

    expect(showNotification).toEqual(true);
    expect(notificationOption.iconImageUrl).toEqual('./assets/images/warning.svg');
  }));

  it('should set the notication class if there is missing price', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.extensionMethods = { showMissingNotification: () => true };
    fixture.detectChanges();
    tick(100);

    expect(showNotification).toEqual(true);
    expect(notificationOption.notificationCssClass).toContain('missing-notification');
  }));

  it('should show the notification icon left aligned if there is missing price', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.extensionMethods = { showMissingNotification: () => true };
    fixture.detectChanges();
    tick(100);

    expect(showNotification).toEqual(true);
    expect(notificationOption.iconPosition).toEqual('left');
  }));
});
