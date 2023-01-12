import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { MissingInformationWarningBoxComponent } from './missing-information-warning-box.component';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { TranslocoModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

// eslint-disable-next-line @angular-eslint/component-selector
@Component({ selector: 'trimble-info-box', template: '<ng-content></ng-content>' })
class InfoBoxTestDoubleComponent {
  @Input() boxType: 'info' | 'warning' = 'info';
  @Input() headerText;
  @Input() visible;
  @Input() actionText;
  @Output() actionClicked = new EventEmitter<any>();
}

describe('MissingInformationWarningBoxComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, TranslocoModule, TranslocoLocaleModule.forRoot()],
      declarations: [MissingInformationWarningBoxComponent, InfoBoxTestDoubleComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: SummaryFacade, useValue: {} },
      ],
    }).compileComponents();
  }));

  describe('template', () => {
    it('should show the warning box if there are any items with a zero net price', () => {
      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of(<any>[
        { netPrice: 10, laborHours: 1 },
        { netPrice: 0, laborHours: 2 },
        { netPrice: 10, laborHours: 3 },
      ]);

      const fixture: ComponentFixture<MissingInformationWarningBoxComponent> = TestBed.createComponent(
        MissingInformationWarningBoxComponent
      );
      fixture.detectChanges();

      const infoBoxStub = fixture.debugElement
        .queryAll(By.directive(InfoBoxTestDoubleComponent))
        .map((e) => e.injector.get(InfoBoxTestDoubleComponent))[0];

      expect(infoBoxStub.visible).toBeTruthy();
    });

    it('should show the warning box if there are any items with a missing net price', () => {
      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of(<any>[
        { netPrice: 10, laborHours: 1 },
        { laborHours: 2 },
        { netPrice: 10, laborHours: 3 },
      ]);

      const fixture: ComponentFixture<MissingInformationWarningBoxComponent> = TestBed.createComponent(
        MissingInformationWarningBoxComponent
      );
      fixture.detectChanges();

      const infoBoxStub = fixture.debugElement
        .queryAll(By.directive(InfoBoxTestDoubleComponent))
        .map((e) => e.injector.get(InfoBoxTestDoubleComponent))[0];

      expect(infoBoxStub.visible).toBeTruthy();
    });

    it('should show the warning box if there are any items with a null net price', () => {
      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of(<any>[
        { netPrice: 10, laborHours: 1 },
        { netPrice: null, laborHours: 2 },
        { netPrice: 10, laborHours: 3 },
      ]);

      const fixture: ComponentFixture<MissingInformationWarningBoxComponent> = TestBed.createComponent(
        MissingInformationWarningBoxComponent
      );
      fixture.detectChanges();

      const infoBoxStub = fixture.debugElement
        .queryAll(By.directive(InfoBoxTestDoubleComponent))
        .map((e) => e.injector.get(InfoBoxTestDoubleComponent))[0];

      expect(infoBoxStub.visible).toBeTruthy();
    });

    it('should show the warning box if there are any items with zero labor', () => {
      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of(<any>[
        { netPrice: 10, laborHours: 1 },
        { netPrice: 20, laborHours: 0 },
        { netPrice: 10, laborHours: 2 },
      ]);

      const fixture: ComponentFixture<MissingInformationWarningBoxComponent> = TestBed.createComponent(
        MissingInformationWarningBoxComponent
      );
      fixture.detectChanges();

      const infoBoxStub = fixture.debugElement
        .queryAll(By.directive(InfoBoxTestDoubleComponent))
        .map((e) => e.injector.get(InfoBoxTestDoubleComponent))[0];

      expect(infoBoxStub.visible).toBeTruthy();
    });

    it('should show the warning box if there are any items with missing labor', () => {
      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of(<any>[
        { netPrice: 10, laborHours: 1 },
        { netPrice: 20 },
        { netPrice: 10, laborHours: 2 },
      ]);

      const fixture: ComponentFixture<MissingInformationWarningBoxComponent> = TestBed.createComponent(
        MissingInformationWarningBoxComponent
      );
      fixture.detectChanges();

      const infoBoxStub = fixture.debugElement
        .queryAll(By.directive(InfoBoxTestDoubleComponent))
        .map((e) => e.injector.get(InfoBoxTestDoubleComponent))[0];

      expect(infoBoxStub.visible).toBeTruthy();
    });

    it('should show the warning box if there are any items with null labor', () => {
      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of(<any>[
        { netPrice: 10, laborHours: 1 },
        { netPrice: 20, laborHours: null },
        { netPrice: 10, laborHours: 2 },
      ]);

      const fixture: ComponentFixture<MissingInformationWarningBoxComponent> = TestBed.createComponent(
        MissingInformationWarningBoxComponent
      );
      fixture.detectChanges();

      const infoBoxStub = fixture.debugElement
        .queryAll(By.directive(InfoBoxTestDoubleComponent))
        .map((e) => e.injector.get(InfoBoxTestDoubleComponent))[0];

      expect(infoBoxStub.visible).toBeTruthy();
    });

    it('should NOT show the warning box if all items have both a net price and labor.', () => {
      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of(<any>[
        { netPrice: 10, laborHours: 2 },
        { netPrice: 10, laborHours: 2 },
        { netPrice: 10, laborHours: 2 },
      ]);

      const fixture: ComponentFixture<MissingInformationWarningBoxComponent> = TestBed.createComponent(
        MissingInformationWarningBoxComponent
      );
      fixture.detectChanges();

      const infoBoxStub = fixture.debugElement
        .queryAll(By.directive(InfoBoxTestDoubleComponent))
        .map((e) => e.injector.get(InfoBoxTestDoubleComponent))[0];

      expect(infoBoxStub.visible).toBeFalsy();
    });

    describe('net price warning', () => {
      it('should display net price singular warning message if an item is missing a net price', () => {
        const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
        summaryFacade.pricedItems$ = of(<any>[
          { netPrice: 10, laborHours: 1 },
          { laborHours: 12 },
          { netPrice: 10, laborHours: 2 },
        ]);

        const fixture: ComponentFixture<MissingInformationWarningBoxComponent> = TestBed.createComponent(
          MissingInformationWarningBoxComponent
        );
        fixture.detectChanges();

        const message: HTMLSpanElement = fixture.debugElement.query(
          By.css('[data-test="net-price-singular-warning"]')
        ).nativeElement;
        expect(message.innerText).toBe('1 en.summary.warningBox.missingMaterialPrice');
      });

      it('should display net price plural warning message if more than one item is missing a net price', () => {
        const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
        summaryFacade.pricedItems$ = of(<any>[
          { netPrice: 10, laborHours: 1, fittingId: 'fit-1', size: '10' },
          { laborHours: 1, fittingId: 'fit-2', size: '20' },
          { laborHours: 1, fittingId: 'fit-3', size: '30' },
        ]);

        const fixture: ComponentFixture<MissingInformationWarningBoxComponent> = TestBed.createComponent(
          MissingInformationWarningBoxComponent
        );
        fixture.detectChanges();

        const message: HTMLSpanElement = fixture.debugElement.query(
          By.css('[data-test="net-price-plural-warning"]')
        ).nativeElement;
        expect(message.innerText).toBe('2 en.summary.warningBox.missingMaterialPrices');
      });

      it('should NOT display if all items have net prices but some have no labor', () => {
        const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
        summaryFacade.pricedItems$ = of(<any>[{ netPrice: 10, laborHours: 1 }, { netPrice: 12 }, { netPrice: 2 }]);

        const fixture: ComponentFixture<MissingInformationWarningBoxComponent> = TestBed.createComponent(
          MissingInformationWarningBoxComponent
        );
        fixture.detectChanges();

        const netPriceMesages = fixture.debugElement.queryAll(
          By.css('[data-test="net-price-singular-warning"],[data-test="net-price-plural-warning"]')
        );

        expect(netPriceMesages.length).toBe(0);
      });

      it('should skip duplicate items when counting items without net prices', () => {
        const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
        summaryFacade.pricedItems$ = of(<any>[
          { fittingId: 'fit-1', size: '10', netPrice: 0, laborHours: 1 },
          { fittingId: 'fit-1', size: '10', netPrice: 0, laborHours: 1 },
          { fittingId: 'fit-2', size: '10', netPrice: 9, laborHours: 1 },
          { fittingId: 'fit-3', size: '10', netPrice: 0, laborHours: 1 },
        ]);

        const fixture: ComponentFixture<MissingInformationWarningBoxComponent> = TestBed.createComponent(
          MissingInformationWarningBoxComponent
        );
        fixture.detectChanges();
        const component = fixture.componentInstance;

        const emits = [];
        component.missingNetPriceCount$.subscribe((count) => emits.push(count));
        expect(emits[0]).toBe(2);
      });
    });

    describe('labor warning', () => {
      it('should display labor singular warning message if an item is missing labor.', () => {
        const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
        summaryFacade.pricedItems$ = of(<any>[
          { netPrice: 10, laborHours: 1 },
          { netPrice: 12 },
          { netPrice: 10, laborHours: 2 },
        ]);

        const fixture: ComponentFixture<MissingInformationWarningBoxComponent> = TestBed.createComponent(
          MissingInformationWarningBoxComponent
        );
        fixture.detectChanges();

        const message: HTMLSpanElement = fixture.debugElement.query(
          By.css('[data-test="labor-singular-warning"]')
        ).nativeElement;
        expect(message.innerText).toBe('1 en.summary.warningBox.missingLabor1');
      });

      it('should display labor plural warning message if more than one item is missing labor.', () => {
        const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
        summaryFacade.pricedItems$ = of(<any>[
          { netPrice: 10, laborHours: 1, fittingId: 'fit-1', size: '10' },
          { netPrice: 12, fittingId: 'fit-2', size: '20' },
          { netPrice: 2, fittingId: 'fit-3', size: '30' },
        ]);

        const fixture: ComponentFixture<MissingInformationWarningBoxComponent> = TestBed.createComponent(
          MissingInformationWarningBoxComponent
        );
        fixture.detectChanges();

        const message: HTMLSpanElement = fixture.debugElement.query(
          By.css('[data-test="labor-plural-warning"]')
        ).nativeElement;
        expect(message.innerText).toBe('2 en.summary.warningBox.missingLabor2');
      });

      it('should NOT display if all items have labor but some have no net prices', () => {
        const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
        summaryFacade.pricedItems$ = of(<any>[{ netPrice: 10, laborHours: 1 }, { laborHours: 12 }, { laborHours: 2 }]);

        const fixture: ComponentFixture<MissingInformationWarningBoxComponent> = TestBed.createComponent(
          MissingInformationWarningBoxComponent
        );
        fixture.detectChanges();

        const laborMesages = fixture.debugElement.queryAll(
          By.css('[data-test="labor-singular-warning"],[data-test="labor-plural-warning"]')
        );

        expect(laborMesages.length).toBe(0);
      });

      it('should skip duplicate items when counting items without labor hour', () => {
        const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
        summaryFacade.pricedItems$ = of(<any>[
          { fittingId: 'fit-1', size: '10', netPrice: 1, laborHours: 0 },
          { fittingId: 'fit-1', size: '10', netPrice: 1, laborHours: 0 },
          { fittingId: 'fit-2', size: '10', netPrice: 1, laborHours: 9 },
          { fittingId: 'fit-3', size: '10', netPrice: 1, laborHours: 0 },
        ]);

        const fixture: ComponentFixture<MissingInformationWarningBoxComponent> = TestBed.createComponent(
          MissingInformationWarningBoxComponent
        );
        fixture.detectChanges();
        const component = fixture.componentInstance;

        const emits = [];
        component.missingLaborCount$.subscribe((count) => emits.push(count));
        expect(emits[0]).toBe(2);
      });
    });

    describe('filter link', () => {
      describe('show these items', () => {
        it('should emit showItemsClicked.', () => {
          const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
          summaryFacade.pricedItems$ = of(<any>[
            { netPrice: 10, laborHours: 1 },
            { laborHours: 12 },
            { laborHours: 2 },
          ]);

          const fixture: ComponentFixture<MissingInformationWarningBoxComponent> = TestBed.createComponent(
            MissingInformationWarningBoxComponent
          );
          fixture.detectChanges();

          const showItemsLink: HTMLAnchorElement = fixture.debugElement.query(
            By.css('[data-test="show-items-link"]')
          ).nativeElement;

          let clickCount = 0;
          const component = fixture.componentInstance;
          component.showItemsClicked.subscribe(() => clickCount++);

          showItemsLink.dispatchEvent(new Event('click'));
          expect(clickCount).toBe(1);
        });

        it('should be hidden after clicked.', () => {
          const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
          summaryFacade.pricedItems$ = of(<any>[
            { netPrice: 10, laborHours: 1 },
            { laborHours: 12 },
            { laborHours: 2 },
          ]);

          const fixture: ComponentFixture<MissingInformationWarningBoxComponent> = TestBed.createComponent(
            MissingInformationWarningBoxComponent
          );
          fixture.detectChanges();

          const showItemsLink: HTMLAnchorElement = fixture.debugElement.query(
            By.css('[data-test="show-items-link"]')
          ).nativeElement;

          showItemsLink.dispatchEvent(new Event('click'));
          fixture.detectChanges();

          expect(fixture.debugElement.query(By.css('[data-test="show-items-link"]'))).toBe(null);
        });

        it('should unhide show all items after clicked.', () => {
          const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
          summaryFacade.pricedItems$ = of(<any>[
            { netPrice: 10, laborHours: 1 },
            { laborHours: 12 },
            { laborHours: 2 },
          ]);

          const fixture: ComponentFixture<MissingInformationWarningBoxComponent> = TestBed.createComponent(
            MissingInformationWarningBoxComponent
          );
          fixture.detectChanges();

          const showItemsLink: HTMLAnchorElement = fixture.debugElement.query(
            By.css('[data-test="show-items-link"]')
          ).nativeElement;

          showItemsLink.dispatchEvent(new Event('click'));
          fixture.detectChanges();

          expect(fixture.debugElement.query(By.css('[data-test="show-all-items-link"]'))).not.toBe(null);
        });
      });

      describe('show all these items', () => {
        it('should emit showAllItemsClicked.', () => {
          const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
          summaryFacade.pricedItems$ = of(<any>[
            { netPrice: 10, laborHours: 1 },
            { laborHours: 12 },
            { laborHours: 2 },
          ]);

          const fixture: ComponentFixture<MissingInformationWarningBoxComponent> = TestBed.createComponent(
            MissingInformationWarningBoxComponent
          );
          fixture.componentInstance.isShowingAllItems = false;
          fixture.detectChanges();

          const showAllItemsLink: HTMLAnchorElement = fixture.debugElement.query(
            By.css('[data-test="show-all-items-link"]')
          ).nativeElement;

          let clickCount = 0;
          const component = fixture.componentInstance;
          component.showAllItemsClicked.subscribe(() => clickCount++);

          showAllItemsLink.dispatchEvent(new Event('click'));
          expect(clickCount).toBe(1);
        });

        it('should be hidden after clicked.', () => {
          const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
          summaryFacade.pricedItems$ = of(<any>[
            { netPrice: 10, laborHours: 1 },
            { laborHours: 12 },
            { laborHours: 2 },
          ]);

          const fixture: ComponentFixture<MissingInformationWarningBoxComponent> = TestBed.createComponent(
            MissingInformationWarningBoxComponent
          );
          fixture.componentInstance.isShowingAllItems = false;
          fixture.detectChanges();

          const showAllItemsLink: HTMLAnchorElement = fixture.debugElement.query(
            By.css('[data-test="show-all-items-link"]')
          ).nativeElement;

          showAllItemsLink.dispatchEvent(new Event('click'));
          fixture.detectChanges();

          expect(fixture.debugElement.query(By.css('[data-test="show-all-items-link"]'))).toBe(null);
        });

        it('should unhide show items after clicked.', () => {
          const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
          summaryFacade.pricedItems$ = of(<any>[
            { netPrice: 10, laborHours: 1 },
            { laborHours: 12 },
            { laborHours: 2 },
          ]);

          const fixture: ComponentFixture<MissingInformationWarningBoxComponent> = TestBed.createComponent(
            MissingInformationWarningBoxComponent
          );
          fixture.componentInstance.isShowingAllItems = false;
          fixture.detectChanges();

          const showAllItemsLink: HTMLAnchorElement = fixture.debugElement.query(
            By.css('[data-test="show-all-items-link"]')
          ).nativeElement;

          showAllItemsLink.dispatchEvent(new Event('click'));
          fixture.detectChanges();

          expect(fixture.debugElement.query(By.css('[data-test="show-items-link"]'))).not.toBe(null);
        });
      });
    });
  });
});
