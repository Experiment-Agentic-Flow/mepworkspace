import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';

import { PriceSettingsComponent } from './price-settings.component';
import { By } from '@angular/platform-browser';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent, MockService } from 'ng-mocks';
import { DistributorPricingFacade } from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';

describe('PriceSettingsComponent', () => {
  let component: PriceSettingsComponent;
  let fixture: ComponentFixture<PriceSettingsComponent>;

  const distributorPricingFacadeStub = MockService(DistributorPricingFacade, {
    selectDistributors() {}
  });

  const stateServiceStub = MockService(StateService, {
    myDistributors$: of([]),
    loadMyDistributors() {}
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [PriceSettingsComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: DistributorPricingFacade, useFactory: () => distributorPricingFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PriceSettingsComponent);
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
      .and.returnValue('')
      .withArgs('distributorPricing.priceSettings', undefined, 'en')
      .and.returnValue('translated-title');

    const fixture = TestBed.createComponent(PriceSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const panelTitle = fixture.debugElement.query(By.css('#priceSettingsTitle')).nativeElement as HTMLHeadingElement;

    expect(panelTitle.textContent).toContain('translated-title');
  });

  describe('distributorsGrid', () => {
    it('should have a translated title', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('distributorPricing.distributorsGrid.listTitle', undefined, 'en')
        .and.returnValue('translated-title');

      const fixture = TestBed.createComponent(PriceSettingsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const panelTitle = fixture.debugElement.query(By.css('#distributorGridTitle'))
        .nativeElement as HTMLHeadingElement;

      expect(panelTitle.textContent).toContain('translated-title');
    });

    describe('configuration', () => {
      it('should not allow grid editing', () => {
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.editing.allowUpdating).toBeFalsy();
      });
    });

    describe('noDataInfographics', () => {
      it('should set a translate no data infographics title', () => {
        const translocoService = TestBed.inject(TranslocoService);
        translocoService.translate = jasmine
          .createSpy('translate')
          .and.returnValue('')
          .withArgs('en.distributorPricing.distributorsGrid.noDataInfographicTitle', undefined, 'en')
          .and.returnValue('translated-title');

        const fixture = TestBed.createComponent(PriceSettingsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.noDataInfoGraphic.title).toEqual('translated-title');
      });

      it('should set a translate no data infographics message', () => {
        const translocoService = TestBed.inject(TranslocoService);
        translocoService.translate = jasmine
          .createSpy('translate')
          .and.returnValue('')
          .withArgs('en.distributorPricing.distributorsGrid.noDataInfographicMessage', undefined, 'en')
          .and.returnValue('translated-message');

        const fixture = TestBed.createComponent(PriceSettingsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.noDataInfoGraphic.message).toEqual('translated-message');
      });

      it('should configure no data infographics to show always', () => {
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.noDataInfoGraphic.showOnlyOnInitialLoad).toBeFalsy();
      });
    });
  });
});
