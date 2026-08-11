import { TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { ItemDescriptionCellTemplateComponent } from './item-description-cell-template.component';
import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { DxDataGridModule, DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent } from 'ng-mocks';
import { AlternateDialogComponent } from '@hcworkspace/shared/user-interface/mep-alternate-dialog';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column
      dataField="itemDescription"
      caption="Item Description"
      cellTemplate="itemDescriptionTemplate"
    ></dxi-data-grid-column>
    <mep-item-description-cell-template></mep-item-description-cell-template>
  </dx-data-grid>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {
  dataSource = [
    {
      catalogNumber: 'catalogNumber-test',
      size: 'size-test',
      itemDescription: 'itemDescription-test',
      manufacturer: 'manufacturer-test',
      isAlternate: true,
    },
  ];
}

describe('ItemDescriptionCellTemplateComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        DxDataGridModule,
        DxTemplateModule,
        DxTooltipModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [WrapperComponent, ItemDescriptionCellTemplateComponent, MockComponent(AlternateDialogComponent)],
      providers: [provideZoneChangeDetection()],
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
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('itemDescription');
  }));

  it('should display alternate icon', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const alternateImg = cellTemplate.querySelector('#alternateIcon') as HTMLImageElement;

    expect(alternateImg.src).toContain('assets/shared/images/alternate-item.svg');
  }));

  it('should hidden alternate icon', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;

    component.dataSource[0].isAlternate = false;
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const alternateImg = cellTemplate.querySelector('#alternateIcon') as HTMLImageElement;

    expect(alternateImg).toBe(null);
  }));
});
