import { Component, provideZoneChangeDetection } from '@angular/core';
import { TestBed, fakeAsync, tick, waitForAsync } from "@angular/core/testing";
import { DxDataGridModule, DxTemplateModule } from "devextreme-angular";
import { ItemDescriptionCellTemplateComponent } from "./item-description-cell-template.component";
import { TranslocoTestingModule } from "@jsverse/transloco";
import { MockComponent } from "ng-mocks";
import { AlternateDialogComponent, SharedUserInterfaceMepAlternateDialogModule } from "@hcworkspace/shared/user-interface/mep-alternate-dialog";
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column dataField="description" caption="Item Description" cellTemplate="itemDescriptionCellTemplate"></dxi-data-grid-column>
    <mep-item-description-cell-template></mep-item-description-cell-template>
  </dx-data-grid>`,
  standalone: false
}) class WrapperComponent {
  dataSource = [
    {
      isAlternate: true,
      originalItem: {
        catalogNumber: 'catalogNumber-test',
        size: 'size-test',
        itemDescription: 'itemDescription-test',
        manufacturer: 'manufacturer-test'
      }
    }
  ];
}

describe('ItemDescriptionCellTemplateComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DxDataGridModule, DxTemplateModule,
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
               defaultLang: 'en',
            }
          }),
        ],
        declarations: [WrapperComponent, ItemDescriptionCellTemplateComponent, MockComponent(AlternateDialogComponent)],
        providers: [
        provideZoneChangeDetection()
      ],
      }).compileComponents();
    })
  );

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
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('description');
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

  it('should display alternate dialog on mouseEnter', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const alternateImg = cellTemplate.querySelector('#alternateIcon') as HTMLImageElement;

    alternateImg.dispatchEvent(new Event('mouseenter'));
    fixture.detectChanges();

    const alternateDialog = cellTemplate.querySelector('#alternateDialog') as HTMLImageElement;

    expect(alternateDialog).not.toBe(null);
  }));

  it('should hidden alternate dialog on mouseLeave', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const alternateImg = cellTemplate.querySelector('#alternateIcon') as HTMLImageElement;

    alternateImg.dispatchEvent(new Event('mouseleave'));
    fixture.detectChanges();

    const alternateDialog = cellTemplate.querySelector('#alternateDialog') as HTMLImageElement;

    expect(alternateDialog).toBe(null);
  }));
});
