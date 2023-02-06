import { Component } from "@angular/core";
import { fakeAsync, TestBed, tick, waitForAsync } from "@angular/core/testing";
import { FormsModule } from "@angular/forms";
import { NgSelectModule } from "@ng-select/ng-select";
import { TranslocoModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { ContractorStatusDateCellTemplateComponent } from "./contractor-status-date-cell-template.component";

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
  <dxi-column dataField="statusDate" caption="Status Date" cellTemplate="statusDateTemplate"></dxi-column>
  <mep-contractor-status-date-cell-template></mep-contractor-status-date-cell-template>
</dx-data-grid>`,
})

class WrapperComponent {
  dataSource = [
    {
      statusDate: new Date('2012-04-30T02:15:12.356Z'),
    },
  ];
}

describe('ContractorStatusDateCellTemplateComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule, TranslocoModule, TranslocoLocaleModule.forRoot(), NgSelectModule,FormsModule],
      declarations: [ContractorStatusDateCellTemplateComponent, WrapperComponent],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display statusDate template', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    expect(cellTemplate.attributes.getNamedItem('data-test-row')!.value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field')!.value).toBe('statusDate');
  }));

  it('should display status date value', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    expect(cellTemplate.innerText).toEqual('4/30/2012');
  }));
});

