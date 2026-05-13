import { Component, Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { MEPCellNotificationOptions, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { TotalCostCellTemplateComponent } from './total-cost-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column
      dataField="totalCost"
      caption="Total Cost"
      cellTemplate="totalCostCellTemplate"
    ></dxi-data-grid-column>
    <mep-total-cost-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-total-cost-cell-template>
  </dx-data-grid>`,
  standalone: false
})
class WrapperComponent {
  dataSource = [
    {
      totalCost: 1.35,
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

describe('TotalCostCellTemplate', () => {
  beforeEach(
    waitForAsync(() => {
      notificationOption = undefined;
      TestBed.configureTestingModule({
        imports: [DxDataGridModule, DxTemplateModule],
        declarations: [WrapperComponent, TotalCostCellTemplateComponent, MEPCellNotificationDirective],
        providers: [
          provideZoneChangeDetection()
        ]
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should have data test tags for notication cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('totalCost');
  }));

  it('should show tooltip for notifcation cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.title).toEqual('1.35');
  }));
});
