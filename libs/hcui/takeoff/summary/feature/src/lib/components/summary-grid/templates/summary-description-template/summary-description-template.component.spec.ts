import { Component, getDebugNode, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
import { AlternateItemsFacade } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { AlternateDialogComponent } from '@hcworkspace/shared/user-interface/mep-alternate-dialog';
import { ItemInfoComponent } from '@hcworkspace/shared/user-interface/mep-item-info';
import { TranslocoTestingModule } from '@jsverse/transloco';
import {
  DxPopupComponent,
  DxPopupModule,
  DxTemplateHost,
  DxDataGridModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { PositionConfig } from 'devextreme/animation/position';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { SummaryDescriptionCellTemplateComponent } from './summary-description-template.component';

import { validateDevExtremeLicense } from 'devextreme-validator';
validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column dataField="itemDescription" cellTemplate="summaryDescriptionTemplate"></dxi-column>
    <mep-summary-description-template></mep-summary-description-template>
  </dx-data-grid>`,
  standalone: false
})
class WrapperComponent {
  dataSource = [
    {
      itemDescription: 'item-description-1',
      replacedId: null,
    },
  ];
}

describe('SummaryDescriptionCellTemplateComponent', () => {
  beforeEach(async () => {
    jest.resetAllMocks();
    const alternateItemsFacadeStub = MockService(AlternateItemsFacade, {
      selectedReplacedItemDetail$: EMPTY,
    });

    await TestBed.configureTestingModule({
      imports: [
        DxPopupModule,
        DxTemplateHost,
        DxDataGridModule,
        DxTooltipModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [WrapperComponent, SummaryDescriptionCellTemplateComponent, MockComponent(ItemInfoComponent), MockComponent(AlternateDialogComponent)],
      providers: [{ provide: AlternateItemsFacade, useFactory: () => alternateItemsFacadeStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should add data test tags', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const descriptionCellTemplate = fixture.debugElement.nativeElement.querySelector(
      '.dx-template-wrapper'
    ) as HTMLDivElement;

    expect(descriptionCellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(descriptionCellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('itemDescription');
  }));

  describe('Alternate Icon', () => {
    it('should not show the alternate icon if data is not an alternate item', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      fixture.detectChanges();
      tick(100);

      const descriptionCellTemplate = fixture.debugElement.nativeElement.querySelector(
        '.dx-template-wrapper'
      ) as HTMLDivElement;
      const alternateIcon = descriptionCellTemplate.querySelector('.summary-description-alternate-icon');

      expect(alternateIcon).toBeNull();
    }));

    it('should show the alternate icon if data is an alternate item', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      fixture.componentInstance.dataSource = [
        {
          itemDescription: 'item-description-1',
          replacedId: 'replaced-id-1',
        },
      ];
      fixture.detectChanges();
      tick(100);

      const descriptionCellTemplate = fixture.debugElement.nativeElement.querySelector(
        '.dx-template-wrapper'
      ) as HTMLDivElement;
      const alternateIcon = descriptionCellTemplate.querySelector('.summary-description-alternate-icon');

      expect(alternateIcon).not.toBeNull();
    }));
  });

  describe('Alternate Icon Hover', () => {
    it('should dispatch alternateItemSelected and map ReplacedItemDetail to ItemDetails on hover', fakeAsync(() => {
      const alternateItemsFacade = TestBed.inject(AlternateItemsFacade);
      alternateItemsFacade.selectedReplacedItemDetail$ = of({
        id: 'replaced-id-1',
        catalogNumber: 'catalog-number-1',
        itemDescription: 'item-description-1',
        manufacturer: 'manufacturer-1',
        sizeString: 'size-string-1',
      });
      const spy = jest.spyOn(alternateItemsFacade, 'alternateItemSelected');

      const fixture = TestBed.createComponent(WrapperComponent);
      fixture.componentInstance.dataSource = [
        {
          itemDescription: 'item-description-1',
          replacedId: 'replaced-id-1',
        },
      ];
      fixture.detectChanges();
      tick(100);

      const summaryDescriptionComponent = fixture.debugElement.children[0].children[0].children[0]
        .componentInstance as SummaryDescriptionCellTemplateComponent;
      summaryDescriptionComponent.onAlternateIconHover('replaced-id-1');
      tick(100);

      expect(spy).toHaveBeenCalledWith('replaced-id-1');
      expect(summaryDescriptionComponent.alternateItemDetailsForTooltip).toEqual({
        catalogNumber: 'catalog-number-1',
        itemDescription: 'item-description-1',
        size: 'size-string-1',
        manufacturer: 'manufacturer-1',
      });
    }));
  });

  describe('Description Field', () => {
    it('should show hand cursor when hovering over description field if its an alternate item', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      fixture.componentInstance.dataSource = [
        {
          itemDescription: 'item-description-1',
          replacedId: 'replaced-id-1',
        },
      ];
      fixture.detectChanges();
      tick(100);

      const descriptionCellTemplate = fixture.debugElement.nativeElement.querySelector(
        '.dx-template-wrapper'
      ) as HTMLDivElement;
      const descriptionField = descriptionCellTemplate.querySelector('.summary-description-text') as HTMLDivElement;

      expect(descriptionField.style.cursor).toEqual('pointer');
    }));

    it('should not show hand cursor when hovering over description field if its not an alternate item', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      fixture.detectChanges();
      tick(100);

      const descriptionCellTemplate = fixture.debugElement.nativeElement.querySelector(
        '.dx-template-wrapper'
      ) as HTMLDivElement;
      const descriptionField = descriptionCellTemplate.querySelector('.summary-description-text') as HTMLDivElement;

      expect(descriptionField.style.cursor).toEqual('default');
    }));

    it('should show summary original item details popup when description is click if its an alternate item', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      fixture.componentInstance.dataSource = [
        {
          itemDescription: 'item-description-1',
          replacedId: 'replaced-id-1',
        },
      ];
      fixture.detectChanges();
      tick(100);

      const descriptionCellTemplate = fixture.debugElement.nativeElement.querySelector(
        '.dx-template-wrapper'
      ) as HTMLDivElement;
      const descriptionField = descriptionCellTemplate.querySelector('.summary-description-text') as HTMLDivElement;
      descriptionField.click();
      fixture.detectChanges();
      flush();

      const summaryOriginalItemDetailsPopup = fixture.debugElement.nativeElement.querySelector('dx-popup');
      expect(summaryOriginalItemDetailsPopup).not.toBeNull();
    }));

    it('should not show summary original item details popup when description is click if its not an alternate item', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      fixture.detectChanges();
      tick(100);

      const descriptionCellTemplate = fixture.debugElement.nativeElement.querySelector(
        '.dx-template-wrapper'
      ) as HTMLDivElement;
      const descriptionField = descriptionCellTemplate.querySelector('.summary-description-text') as HTMLDivElement;
      descriptionField.click();
      fixture.detectChanges();
      flush();

      const summaryOriginalItemDetailsPopup = fixture.debugElement.nativeElement.querySelector('dx-popup');
      expect(summaryOriginalItemDetailsPopup).toBeNull();
    }));

    it('should hide summary original item details popup when clicked outside popup', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      fixture.componentInstance.dataSource = [
        {
          itemDescription: 'item-description-1',
          replacedId: 'replaced-id-1',
        },
      ];
      fixture.detectChanges();
      tick(100);
      const descriptionCellTemplate = fixture.debugElement.nativeElement.querySelector(
        '.dx-template-wrapper'
      ) as HTMLDivElement;
      const descriptionField = descriptionCellTemplate.querySelector('.summary-description-text') as HTMLDivElement;
      descriptionField.click();
      fixture.detectChanges();
      flush();

      const summaryOriginalItemDetailsPopup = getDebugNode(fixture.debugElement.nativeElement.querySelector('dx-popup'))
        .componentInstance as DxPopupComponent;
      summaryOriginalItemDetailsPopup.onHidden.emit();
      fixture.detectChanges();

      expect(fixture.debugElement.nativeElement.querySelector('dx-popup')).toBeNull();
    }));

    describe('Summary Original Item Details Popup', () => {
      let fixture: ComponentFixture<WrapperComponent>;
      let summaryOriginalItemDetailsPopup: DxPopupComponent;

      beforeEach(fakeAsync(() => {
        jest.resetAllMocks();
        const alternateItemsFacade = TestBed.inject(AlternateItemsFacade);
        alternateItemsFacade.selectedReplacedItemDetail$ = of({
          id: 'id-1',
          catalogNumber: 'catalog-number-1',
          itemDescription: 'item-description-1',
          manufacturer: 'manufacturer-1',
          sizeString: 'size-string-1',
        });

        fixture = TestBed.createComponent(WrapperComponent);
        fixture.componentInstance.dataSource = [
          {
            itemDescription: 'item-description-1',
            replacedId: 'replaced-id-1',
          },
        ];
        fixture.detectChanges();
        tick(100);
        const descriptionCellTemplate = fixture.debugElement.nativeElement.querySelector(
          '.dx-template-wrapper'
        ) as HTMLDivElement;
        const descriptionField = descriptionCellTemplate.querySelector('.summary-description-text') as HTMLDivElement;
        descriptionField.click();
        fixture.detectChanges();
        flush();

        summaryOriginalItemDetailsPopup = getDebugNode(fixture.debugElement.nativeElement.querySelector('dx-popup'))
          .componentInstance as DxPopupComponent;
      }));

      it('should set auto height', () => {
        expect(summaryOriginalItemDetailsPopup.height).toEqual('auto');
      });

      it('should set width', () => {
        expect(summaryOriginalItemDetailsPopup.width).toEqual(450);
      });

      it('should hide popup when click outside of popup', () => {
        expect(summaryOriginalItemDetailsPopup.hideOnOutsideClick).toBeTruthy();
      });

      it('should not show shading behind popup', () => {
        expect(summaryOriginalItemDetailsPopup.shading).toBeFalsy();
      });

      it('should not show default close button on popup', () => {
        expect(summaryOriginalItemDetailsPopup.showCloseButton).toBeFalsy();
      });

      it('should not show default title on popup', () => {
        expect(summaryOriginalItemDetailsPopup.showTitle).toBeFalsy();
      });

      it('should have class attribute for popup', () => {
        expect(summaryOriginalItemDetailsPopup.wrapperAttr.class).toEqual('summary-original-item-details-popup');
      });

      it('should set popup position where to show from the parent', () => {
        expect((summaryOriginalItemDetailsPopup.position as PositionConfig).at).toEqual('left bottom');
        expect((summaryOriginalItemDetailsPopup.position as PositionConfig).my).toEqual('left top');
      });

      it('should show original item details on popup', () => {
        const originalItemDetailsComponent = getDebugNode(
          document.querySelector('.summary-original-item-details-popup mep-item-info')
        ).componentInstance as ItemInfoComponent;

        expect(originalItemDetailsComponent.items[0].fieldValue).toEqual('catalog-number-1');
        expect(originalItemDetailsComponent.items[1].fieldValue).toEqual('item-description-1');
        expect(originalItemDetailsComponent.items[2].fieldValue).toEqual('size-string-1');
        expect(originalItemDetailsComponent.items[3].fieldValue).toEqual('manufacturer-1');
      });

      it('should hide the popup when close clicked from original item details component', () => {
        const originalItemDetailsComponent = getDebugNode(
          document.querySelector('.summary-original-item-details-popup mep-item-info')
        ).componentInstance as ItemInfoComponent;
        originalItemDetailsComponent.closeClick.emit();
        fixture.detectChanges();

        expect(fixture.debugElement.nativeElement.querySelector('dx-popup')).toBeNull();
      });
    });
  });
});
