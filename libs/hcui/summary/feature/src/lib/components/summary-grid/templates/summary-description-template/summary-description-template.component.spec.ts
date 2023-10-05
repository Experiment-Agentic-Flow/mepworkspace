import { Component, getDebugNode } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import {
  DxDataGridModule,
  DxPopupComponent,
  DxPopupModule,
  DxTemplateModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { SummaryDescriptionCellTemplateComponent } from './summary-description-template.component';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import {
  EstimateLineItemSummaryService,
  OriginalItemDetails,
  StateService,
} from '@hcworkspace/hcui/summary/data-access';
import { EMPTY, of } from 'rxjs';
import { ItemInfoComponent } from '@hcworkspace/shared/user-interface/mep-item-info';
import { PositionConfig } from 'devextreme/animation/position';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column
      dataField="itemDescription"
      caption="Item Description"
      cellTemplate="summaryDescriptionTemplate"
    ></dxi-column>
    <mep-summary-description-template></mep-summary-description-template>
  </dx-data-grid>`,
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
  beforeEach(waitForAsync(() => {
    const stateServiceStub = MockService(StateService, {
      currencySymbol$: of('$'),
    });

    const estimateLineItemSummaryServiceStub = MockService(EstimateLineItemSummaryService, {
      getOriginalItemDetails(replacedId) {
        return EMPTY;
      },
    });

    TestBed.configureTestingModule({
      imports: [
        DxDataGridModule,
        DxTemplateModule,
        MockModule(DxTooltipModule),
        MockModule(DxPopupModule),
        TranslocoTestingModule,
      ],
      declarations: [WrapperComponent, SummaryDescriptionCellTemplateComponent, MockComponent(ItemInfoComponent)],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: EstimateLineItemSummaryService, useFactory: () => estimateLineItemSummaryServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  }));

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
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(estimateLineItemSummaryService, 'getOriginalItemDetails')
        .withArgs('replaced-id-1')
        .and.returnValue(
          of({
            catalogNumber: 'catalog-number-1',
            itemDescription: 'item-description-1',
            manufacturer: 'manufacturer-1',
            sizeString: 'size-string-1',
            unitPrice: 100,
          } as OriginalItemDetails)
        );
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

      const summaryOriginalItemDetailsPopup = fixture.debugElement.nativeElement.querySelector('dx-popup');
      expect(summaryOriginalItemDetailsPopup).toBeNull();
    }));

    it('should hide summary original item details popup when clicked outside popup', fakeAsync(() => {
      const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(estimateLineItemSummaryService, 'getOriginalItemDetails')
        .withArgs('replaced-id-1')
        .and.returnValue(
          of({
            catalogNumber: 'catalog-number-1',
            itemDescription: 'item-description-1',
            manufacturer: 'manufacturer-1',
            sizeString: 'size-string-1',
            unitPrice: 100,
          } as OriginalItemDetails)
        );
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
        const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
        spyOn(estimateLineItemSummaryService, 'getOriginalItemDetails')
          .withArgs('replaced-id-1')
          .and.returnValue(
            of({
              catalogNumber: 'catalog-number-1',
              itemDescription: 'item-description-1',
              manufacturer: 'manufacturer-1',
              sizeString: 'size-string-1',
            } as OriginalItemDetails)
          );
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
          fixture.debugElement.nativeElement.querySelector('mep-item-info')
        ).componentInstance as ItemInfoComponent;
        expect(originalItemDetailsComponent.items[0].fieldValue).toEqual('catalog-number-1');
        expect(originalItemDetailsComponent.items[1].fieldValue).toEqual('item-description-1');
        expect(originalItemDetailsComponent.items[2].fieldValue).toEqual('size-string-1');
        expect(originalItemDetailsComponent.items[3].fieldValue).toEqual('manufacturer-1');
      });

      it('should hide the popup when close clicked from original item details component', () => {
        const originalItemDetailsComponent = getDebugNode(
          fixture.debugElement.nativeElement.querySelector('mep-item-info')
        ).componentInstance as ItemInfoComponent;
        originalItemDetailsComponent.closeClick.emit();
        fixture.detectChanges();

        expect(fixture.debugElement.nativeElement.querySelector('dx-popup')).toBeNull();
      });
    });
  });
});
