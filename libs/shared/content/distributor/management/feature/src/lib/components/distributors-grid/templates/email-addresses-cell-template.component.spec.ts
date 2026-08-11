import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { DxDataGridModule, DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { EmailAddressesCellTemplateComponent } from './email-addresses-cell-template.component';
import { MockComponent } from 'ng-mocks';
import { ChipComponent } from '@hcworkspace/shared/user-interface/mep-chips';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { provideNgReflectAttributes } from '@angular/core';

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column dataField="emailAddresses" cellTemplate="emailAddressesTemplate"></dxi-data-grid-column>
    <mep-email-addresses-template></mep-email-addresses-template>
  </dx-data-grid>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {
  dataSource = [
    {
      contacts: [
        {
          id: 'contact-1',
          email: 'email-1',
        },
        {
          id: 'contact-2',
          email: 'email-2',
        },
      ],
    },
  ];
}

describe('EmailAddressesCellTemplateComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule, DxTooltipModule],
      declarations: [WrapperComponent, EmailAddressesCellTemplateComponent, MockComponent(ChipComponent)],
      providers: [provideNgReflectAttributes(), provideZoneChangeDetection()],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should have data test tags for description cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('emailAddresses');
  }));

  it('should display main chip', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const mainChip = cellTemplate.querySelector('#mainEmailAddress') as HTMLImageElement;

    expect(mainChip).toBeTruthy();
  }));

  it('should setup main chip with right information', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const mainChip = cellTemplate.querySelector('#mainEmailAddress') as HTMLElement;
    const color = mainChip.getAttribute('ng-reflect-color');
    const backgroundColor = mainChip.getAttribute('ng-reflect-background-color');
    const text = mainChip.getAttribute('ng-reflect-text');

    expect(mainChip).toBeTruthy();
    expect(color).toEqual('#252a2e');
    expect(backgroundColor).toEqual('#cbcdd6');
    expect(text).toEqual(component.dataSource[0].contacts[0].email);
  }));

  it('should display countOfEmails chip', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const countOfEmailsChip = cellTemplate.querySelector('#countOfEmails') as HTMLImageElement;

    expect(countOfEmailsChip).toBeTruthy();
  }));

  it('should setup countOfEmails chip with right information', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const mainChip = cellTemplate.querySelector('#countOfEmails') as HTMLElement;
    const color = mainChip.getAttribute('ng-reflect-color');
    const backgroundColor = mainChip.getAttribute('ng-reflect-background-color');
    const text = mainChip.getAttribute('ng-reflect-text');

    expect(mainChip).toBeTruthy();
    expect(color).toEqual('#252a2e');
    expect(backgroundColor).toEqual('#cbcdd6');
    expect(text).toEqual(`+ ${component.dataSource[0].contacts.length - 1}`);
  }));
});
