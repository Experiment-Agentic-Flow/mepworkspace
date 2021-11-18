import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';

import { PriceSettingsComponent } from './price-settings.component';
import { By } from '@angular/platform-browser';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { Router } from '@angular/router';

describe('PriceSettingsComponent', () => {
  let component: PriceSettingsComponent;
  let fixture: ComponentFixture<PriceSettingsComponent>;

  const stateServiceStub = <any>{
    startingBreadcrumb$: of([]),
  };

  const router: Router = <any>{
    navigate() {},
  };
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [PriceSettingsComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: Router, useFactory: () => router },
      ],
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

  describe('cancelButton', () => {
    it('should have a translated label', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('distributorPricing.cancel', undefined, 'en')
        .and.returnValue('translated-label');

      const fixture = TestBed.createComponent(PriceSettingsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const btnCancel = fixture.debugElement.query(By.css('#btnCancel')).nativeElement as HTMLButtonElement;

      expect(btnCancel.textContent).toContain('translated-label');
    });

    it('click should navigate to consumer route', () => {
      const stateService = TestBed.inject(StateService);
      stateService.startingBreadcrumb$ = of([
        { name: 'estimate-name', path: '/summary' },
        { name: 'Summary', path: '/summary' },
      ]);
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const fixture = TestBed.createComponent(PriceSettingsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const btnCancel = fixture.debugElement.query(By.css('#btnCancel')).nativeElement as HTMLButtonElement;
      btnCancel.click();

      expect(router.navigate).toHaveBeenCalledWith(['/summary']);
    });
  });
});
