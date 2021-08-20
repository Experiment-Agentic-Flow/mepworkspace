import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TakeoffDuplicateItemComponent } from './takeoff-duplicate-item.component';
import { PricingLaborComponent, SliderPanelComponent, SliderPanelTestDoubleComponent } from '@hcworkspace/hcui/shared/ui';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';
import { TakeoffItemBasicDetailComponent } from 'libs/hcui/estimate-takeoff/ui/src/lib/components/takeoff-item-basic-detail/takeoff-item-basic-detail.component';

describe('TakeoffDuplicateItemComponent', () => {
  let component: TakeoffDuplicateItemComponent;
  let fixture: ComponentFixture<TakeoffDuplicateItemComponent>;

  beforeEach(
    waitForAsync(() => {
      const stateServiceStub = MockService(StateService, {
        currencySymbol$: of(undefined)
      });

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule],
        declarations: [
          TakeoffDuplicateItemComponent, 
          SliderPanelTestDoubleComponent,
          MockComponent(TakeoffItemBasicDetailComponent),
          MockComponent(PricingLaborComponent)
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: StateService, useFactory: () => stateServiceStub }
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have a translated title', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jasmine
      .createSpy('translate')
      .withArgs('estimateTakeoff.duplicateItem.duplicateItem', undefined, 'en')
      .and.returnValue('translated-title');

    const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
    fixture.componentInstance.isOpen = true;
    fixture.detectChanges();

    const panelTitle = fixture.debugElement.query(By.css('#duplicateTakeoffTitle')).nativeElement as HTMLHeadingElement;

    expect(panelTitle.textContent).toContain('translated-title');
  });

  describe('Panel visibility', () => {
    let sliderPanel: SliderPanelComponent;
    let fixture: ComponentFixture<TakeoffDuplicateItemComponent>;

    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      fixture.componentInstance.isOpen = true;
      fixture.detectChanges();
      sliderPanel = fixture.debugElement
        .query(By.directive(SliderPanelComponent))
        .injector.get(SliderPanelComponent);
    });

    it('should show the panel when input configured as open', () => {
      fixture.componentInstance.isOpen = false;
      fixture.detectChanges();

      fixture.componentInstance.isOpen = true;
      fixture.detectChanges();

      const sliderPanel = fixture.debugElement.query(By.directive(SliderPanelComponent))
        .componentInstance as SliderPanelComponent;

      expect(sliderPanel.isOpen).toBeTruthy();
    });

    it('should close the panel when input configured as NOT open', () => {
      fixture.componentInstance.isOpen = true;
      fixture.detectChanges();

      fixture.componentInstance.isOpen = false;
      fixture.detectChanges();

      const sliderPanel = fixture.debugElement.query(By.directive(SliderPanelComponent));

      expect(sliderPanel).toBeNull();
    });

    it("should close the panel when slider panel close icon is clicked", () => {
      const component = fixture.componentInstance;
      spyOn(component.isOpenChange, 'emit');

      sliderPanel.close.emit();

      expect(component.isOpen).toBeFalsy();
    });

    it("should emit that the panel open state has changed", () => {
      const component = fixture.componentInstance;
      spyOn(component.isOpenChange, 'emit');

      sliderPanel.close.emit();

      expect(component.isOpenChange.emit).toHaveBeenCalled();
    });
  });

  describe('Basic details' ,() => {
    it('should display the basic details of the item being duplicated', () => {
      fixture.componentInstance.isOpen = true;
      fixture.componentInstance.duplicateItem = <any> {
        itemDescription: 'description',
        catalogNumber: 'catalog-number',
        sizeString: 'size'
      };
      fixture.componentInstance.ngOnChanges({ duplicateItem: { currentValue: fixture.componentInstance.duplicateItem } });
      fixture.detectChanges();

      const basicDetailsComponent = fixture.debugElement.query(By.directive(TakeoffItemBasicDetailComponent))
        .componentInstance as TakeoffItemBasicDetailComponent;

      expect(basicDetailsComponent.itemDetails.description).toEqual('description');
      expect(basicDetailsComponent.itemDetails.catalogNumber).toEqual('catalog-number');
      expect(basicDetailsComponent.itemDetails.size).toEqual('size');
    });
  })

  describe('Price / labor details' ,() => {
    it('should display the price labor details of the item being duplicated', () => {
      fixture.componentInstance.isOpen = true;
      fixture.componentInstance.duplicateItem = <any> {
        unitPrice: 1,
        priceTotal: 2,
        labor: 3,
        laborTotal: 4
      };
      fixture.componentInstance.ngOnChanges({ duplicateItem: { currentValue: fixture.componentInstance.duplicateItem } });
      fixture.detectChanges();

      const priceLaborComponent = fixture.debugElement.query(By.directive(PricingLaborComponent))
        .componentInstance as PricingLaborComponent;

      expect(priceLaborComponent.priceLaborQuantity.price.price).toEqual(1);
      expect(priceLaborComponent.priceLaborQuantity.price.totalPrice).toEqual(2);
      expect(priceLaborComponent.priceLaborQuantity.labor.labor).toEqual(3);
      expect(priceLaborComponent.priceLaborQuantity.labor.totalLabor).toEqual(4);
    });

    it('should display correct currency for the price labor details', () => {
      const stateService = TestBed.inject(StateService);
      stateService.currencySymbol$ = of("$");

      const fixture = TestBed.createComponent(TakeoffDuplicateItemComponent);
      fixture.componentInstance.isOpen = true;
      fixture.detectChanges();

      const priceLaborComponent = fixture.debugElement.query(By.directive(PricingLaborComponent))
        .componentInstance as PricingLaborComponent;

      expect(priceLaborComponent.currencySymbol).toEqual('$');
    });
  })
});
