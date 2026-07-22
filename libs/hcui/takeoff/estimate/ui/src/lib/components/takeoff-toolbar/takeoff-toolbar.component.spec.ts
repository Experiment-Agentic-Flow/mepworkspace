import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxToolbarModule } from 'devextreme-angular';
import { ToolbarOptions } from '../models/toolbar-options';
import { TakeoffToolbarComponent } from './takeoff-toolbar.component';
import { validateDevExtremeLicense } from 'devextreme-validator';
validateDevExtremeLicense();

describe('TakeoffToolbarComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TakeoffToolbarComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxToolbarModule,
        AngularSvgIconModule.forRoot(),
        RouterTestingModule,
        HttpClientTestingModule,
      ],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffToolbarComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('Toolbar Item Visibility', () => {
    describe('Default Visibility', () => {
      it('should show audit trail by default', () => {
        const fixture = TestBed.createComponent(TakeoffToolbarComponent);
        fixture.detectChanges();

        const estimateTakeoffAuditTrail = fixture.debugElement.query(
          By.css('#estimateTakeoffAuditTrail')
        ).nativeElement;

        expect(estimateTakeoffAuditTrail).toBeDefined();
      });

      it('should show library search by default', () => {
        const fixture = TestBed.createComponent(TakeoffToolbarComponent);
        fixture.detectChanges();

        const estimateTakeoffSearch = fixture.debugElement.query(By.css('#estimateTakeoffSearch')).nativeElement;

        expect(estimateTakeoffSearch).toBeDefined();
      });

      it('should show custom item by default', () => {
        const fixture = TestBed.createComponent(TakeoffToolbarComponent);
        fixture.detectChanges();

        const estimateTakeoffCustomItem = fixture.debugElement.query(
          By.css('#estimateTakeoffCustomItem')
        ).nativeElement;

        expect(estimateTakeoffCustomItem).toBeDefined();
      });

      it('should show favorites by default', () => {
        const fixture = TestBed.createComponent(TakeoffToolbarComponent);
        fixture.detectChanges();

        const favoritesTakeoff = fixture.debugElement.query(By.css('#favoritesTakeoff'));

        expect(favoritesTakeoff).toBeDefined();
      });

      it('should not show next button by default', () => {
        const fixture = TestBed.createComponent(TakeoffToolbarComponent);
        fixture.detectChanges();

        const nextButton = fixture.debugElement.query(By.css('#nextButton'));

        expect(nextButton).toBeNull();
      });

      it('should show search template by default', () => {
        const fixture = TestBed.createComponent(TakeoffToolbarComponent);
        fixture.detectChanges();

        const estimateTakeoffSearch = fixture.debugElement.query(By.css('#estimateTakeoffSearch'));

        expect(estimateTakeoffSearch).toBeDefined();
      });

      it('should show custom item template by default', () => {
        const fixture = TestBed.createComponent(TakeoffToolbarComponent);
        fixture.detectChanges();

        const estimateTakeoffCustomItem = fixture.debugElement.query(By.css('#estimateTakeoffCustomItem'));

        expect(estimateTakeoffCustomItem).toBeDefined();
      });
    });

    describe('Override Default Visibility', () => {
      it('should not show audit trail if showAuditTrail is false', () => {
        const fixture = TestBed.createComponent(TakeoffToolbarComponent);
        fixture.componentInstance.showAuditTrail = false;
        fixture.detectChanges();

        const estimateTakeoffAuditTrail = fixture.debugElement.query(By.css('#estimateTakeoffAuditTrail'));

        expect(estimateTakeoffAuditTrail).toBeNull();
      });

      it('should show favorites if showFavorites is true', () => {
        const fixture = TestBed.createComponent(TakeoffToolbarComponent);
        fixture.componentInstance.showFavoritesTakeoff = true;
        fixture.detectChanges();

        const favoritesTakeoff = fixture.debugElement.query(By.css('#favoritesTakeoff')).nativeElement;

        expect(favoritesTakeoff).toBeDefined();
      });

      it('should show designations if showDesignations is true', () => {
        const fixture = TestBed.createComponent(TakeoffToolbarComponent);
        fixture.componentInstance.showDesignationsTakeoff = true;
        fixture.detectChanges();

        const designationTakeoff = fixture.debugElement.query(By.css('#designationTakeoff')).nativeElement;

        expect(designationTakeoff).toBeDefined();
      });

      it('should show specialized if showSpecializedTakeoff is true', () => {
        const fixture = TestBed.createComponent(TakeoffToolbarComponent);
        fixture.componentInstance.showSpecializedTakeoff = true;
        fixture.detectChanges();

        const specializedTakeoff = fixture.debugElement.query(By.css('#specializedTakeoff')).nativeElement;

        expect(specializedTakeoff).toBeDefined();
      });

      it('should show next button if showNextButton is true', () => {
        const fixture = TestBed.createComponent(TakeoffToolbarComponent);
        fixture.componentInstance.showNextButton = true;
        fixture.detectChanges();

        const nextButton = fixture.debugElement.query(By.css('#nextButton')).nativeElement;

        expect(nextButton).toBeDefined();
      });

      it('should not show detach primary drawing button if allowCombinePrimaryDrawing is false', () => {
        const fixture = TestBed.createComponent(TakeoffToolbarComponent);
        fixture.componentInstance.allowCombinePrimaryDrawing = false;
        fixture.detectChanges();

        const detachPrimaryDrawingButton = fixture.debugElement.query(By.css('#detachPrimaryDrawingButton'));

        expect(detachPrimaryDrawingButton).toBeNull();
      });

      it('should show detach primary drawing button if allowCombinePrimaryDrawing is true', () => {
        const fixture = TestBed.createComponent(TakeoffToolbarComponent);
        fixture.componentInstance.allowCombinePrimaryDrawing = true;
        fixture.detectChanges();

        const detachPrimaryDrawingButton = fixture.debugElement.query(By.css('#detachPrimaryDrawingButton'));

        expect(detachPrimaryDrawingButton).toBeDefined();
      });

      it('should not show search template if showSearchTemplate is false', () => {
        const fixture = TestBed.createComponent(TakeoffToolbarComponent);
        fixture.componentInstance.showSearchTemplate = false;
        fixture.detectChanges();

        const estimateTakeoffSearch = fixture.debugElement.query(By.css('#estimateTakeoffSearch'));

        expect(estimateTakeoffSearch).toBeNull();
      });

      it('should show search template if showSearchTemplate is true', () => {
        const fixture = TestBed.createComponent(TakeoffToolbarComponent);
        fixture.componentInstance.showSearchTemplate = true;
        fixture.detectChanges();

        const estimateTakeoffSearch = fixture.debugElement.query(By.css('#estimateTakeoffSearch')).nativeElement;

        expect(estimateTakeoffSearch).toBeDefined();
      });

      it('should not show custom item template if showCustomItemTemplate is false', () => {
        const fixture = TestBed.createComponent(TakeoffToolbarComponent);
        fixture.componentInstance.showCustomItemTemplate = false;
        fixture.detectChanges();

        const estimateTakeoffCustomItem = fixture.debugElement.query(By.css('#estimateTakeoffCustomItem'));

        expect(estimateTakeoffCustomItem).toBeNull();
      });

      it('should show custom item template if showCustomItemTemplate is true', () => {
        const fixture = TestBed.createComponent(TakeoffToolbarComponent);
        fixture.componentInstance.showCustomItemTemplate = true;
        fixture.detectChanges();

        const estimateTakeoffCustomItem = fixture.debugElement.query(
          By.css('#estimateTakeoffCustomItem')
        ).nativeElement;

        expect(estimateTakeoffCustomItem).toBeDefined();
      });
    });
  });

  describe('SetActiveToolbarItem', () => {
    it('should set audit trail as active toolbar item', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.componentInstance.activeToolbarItem = ToolbarOptions.AuditTrail;
      fixture.detectChanges();

      const activeToolbarItems = fixture.debugElement.queryAll(By.css('.active'));
      expect(activeToolbarItems.length).toEqual(1);
      expect((activeToolbarItems[0].nativeElement as HTMLElement).id).toEqual('estimateTakeoffAuditTrail');
    });

    it('should set library search as active toolbar item', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.componentInstance.activeToolbarItem = ToolbarOptions.Search;
      fixture.detectChanges();

      const activeToolbarItems = fixture.debugElement.queryAll(By.css('.active'));
      expect(activeToolbarItems.length).toEqual(1);
      expect((activeToolbarItems[0].nativeElement as HTMLElement).id).toEqual('estimateTakeoffSearch');
    });

    it('should set favorites as active toolbar item', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.componentInstance.showFavoritesTakeoff = true;
      fixture.componentInstance.activeToolbarItem = ToolbarOptions.Favorites;
      fixture.detectChanges();

      const activeToolbarItems = fixture.debugElement.queryAll(By.css('.active'));
      expect(activeToolbarItems.length).toEqual(1);
      expect((activeToolbarItems[0].nativeElement as HTMLElement).id).toEqual('favoritesTakeoff');
    });

    it('should set custom item as active toolbar item', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.componentInstance.activeToolbarItem = ToolbarOptions.CustomItem;
      fixture.detectChanges();

      const activeToolbarItems = fixture.debugElement.queryAll(By.css('.active'));
      expect(activeToolbarItems.length).toEqual(1);
      expect((activeToolbarItems[0].nativeElement as HTMLElement).id).toEqual('estimateTakeoffCustomItem');
    });

    it('should set specialized as active toolbar item', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.componentInstance.showSpecializedTakeoff = true;
      fixture.componentInstance.activeToolbarItem = ToolbarOptions.Specialized;
      fixture.detectChanges();

      const activeToolbarItems = fixture.debugElement.queryAll(By.css('.active'));
      expect(activeToolbarItems.length).toEqual(1);
      expect((activeToolbarItems[0].nativeElement as HTMLElement).id).toEqual('specializedTakeoff');
    });
  });

  describe('DisableToolbarItem', () => {
    it('should disable audit trail toolbar item if isAddTakeoffDisabled is true', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.componentInstance.isAddTakeoffDisabled = true;
      fixture.detectChanges();

      const estimateTakeoffAuditTrail = fixture.debugElement.query(By.css('#estimateTakeoffAuditTrail'))
        .nativeElement as HTMLAnchorElement;
      expect(estimateTakeoffAuditTrail.classList).toContain('disabled');
    });

    it('should disable library search toolbar item if isAddTakeoffDisabled is true', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.componentInstance.isAddTakeoffDisabled = true;
      fixture.detectChanges();

      const estimateTakeoffSearch = fixture.debugElement.query(By.css('#estimateTakeoffSearch'))
        .nativeElement as HTMLAnchorElement;
      expect(estimateTakeoffSearch.classList).toContain('disabled');
    });

    it('should disable favorites toolbar item if isAddTakeoffDisabled is true', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.componentInstance.showFavoritesTakeoff = true;
      fixture.componentInstance.isAddTakeoffDisabled = true;
      fixture.detectChanges();

      const favoritesTakeoff = fixture.debugElement.query(By.css('#favoritesTakeoff'))
        .nativeElement as HTMLAnchorElement;
      expect(favoritesTakeoff.classList).toContain('disabled');
    });

    it('should disable specialized toolbar item if isAddTakeoffDisabled is true', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.componentInstance.showSpecializedTakeoff = true;
      fixture.componentInstance.isAddTakeoffDisabled = true;
      fixture.detectChanges();

      const specializedTakeoff = fixture.debugElement.query(By.css('#specializedTakeoff'))
        .nativeElement as HTMLAnchorElement;
      expect(specializedTakeoff.classList).toContain('disabled');
    });

    it('should disable custom item toolbar item if isAddTakeoffDisabled is true', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.componentInstance.isAddTakeoffDisabled = true;
      fixture.detectChanges();

      const estimateTakeoffCustomItem = fixture.debugElement.query(By.css('#estimateTakeoffCustomItem'))
        .nativeElement as HTMLAnchorElement;
      expect(estimateTakeoffCustomItem.classList).toContain('disabled');
    });

    it('should hide the DuctWork toolbar item if showHvacTakeoff is false', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.componentInstance.showHvacTakeoff = false;
      fixture.detectChanges();

      const hvacTab = fixture.debugElement.query(By.css('#hvacTakeoff'));
      expect(hvacTab).toBeFalsy();
    });

    it('should show the Ductwork toolbar item if showHvacTakeoff is true', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.componentInstance.showHvacTakeoff = true;
      fixture.detectChanges();

      const hvacTab = fixture.debugElement.query(By.css('#hvacTakeoff'));
      expect(hvacTab).toBeTruthy();
    });

    it('should disable assemblies toolbar item if isAddTakeoffDisabled is true', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.componentInstance.showAssembliesTakeoff = true;
      fixture.componentInstance.isAddTakeoffDisabled = true;
      fixture.detectChanges();

      const estimateTakeoffAuditTrail = fixture.debugElement.query(By.css('#assembliesTakeoff'))
        .nativeElement as HTMLAnchorElement;
      expect(estimateTakeoffAuditTrail.classList).toContain('disabled');
    });

    it('should disable recommended takeoff toolbar item if isAddTakeoffDisabled is true', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.componentInstance.showRecommendedTakeoff = true;
      fixture.componentInstance.isAddTakeoffDisabled = true;
      fixture.detectChanges();

      const estimateTakeoffAuditTrail = fixture.debugElement.query(By.css('#recommendedTakeoff'))
        .nativeElement as HTMLAnchorElement;
      expect(estimateTakeoffAuditTrail.classList).toContain('disabled');
    });
  });

  describe('onTakeoffToolbarItemClick', () => {
    it('should emit auditTrailClicked when audit trail tab clicked', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.detectChanges();
      jest.spyOn(fixture.componentInstance.activeToolbarItemChange, 'emit');

      const estimateTakeoffAuditTrail = fixture.debugElement.query(By.css('#estimateTakeoffAuditTrail'))
        .nativeElement as HTMLAnchorElement;
      estimateTakeoffAuditTrail.click();

      expect(fixture.componentInstance.activeToolbarItemChange.emit).toHaveBeenCalledWith(ToolbarOptions.AuditTrail);
    });

    it('should emit searchClicked when library search tab clicked', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.detectChanges();
      jest.spyOn(fixture.componentInstance.activeToolbarItemChange, 'emit');

      const estimateTakeoffSearch = fixture.debugElement.query(By.css('#estimateTakeoffSearch'))
        .nativeElement as HTMLAnchorElement;
      estimateTakeoffSearch.click();

      expect(fixture.componentInstance.activeToolbarItemChange.emit).toHaveBeenCalledWith(ToolbarOptions.Search);
    });

    it('should emit favoritesTakeoffClicked when favorites tab clicked', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.componentInstance.showFavoritesTakeoff = true;
      fixture.detectChanges();
      jest.spyOn(fixture.componentInstance.activeToolbarItemChange, 'emit');

      const favoritesTakeoff = fixture.debugElement.query(By.css('#favoritesTakeoff'))
        .nativeElement as HTMLAnchorElement;
      favoritesTakeoff.click();

      expect(fixture.componentInstance.activeToolbarItemChange.emit).toHaveBeenCalledWith(ToolbarOptions.Favorites);
    });

    it('should emit specializedTakeoffClicked when specialized tab clicked', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.componentInstance.showSpecializedTakeoff = true;
      fixture.detectChanges();
      jest.spyOn(fixture.componentInstance.activeToolbarItemChange, 'emit');

      const specializedTakeoff = fixture.debugElement.query(By.css('#specializedTakeoff'))
        .nativeElement as HTMLAnchorElement;
      specializedTakeoff.click();

      expect(fixture.componentInstance.activeToolbarItemChange.emit).toHaveBeenCalledWith(ToolbarOptions.Specialized);
    });

    it('should emit addCustomItemClicked when custom item tab clicked', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.detectChanges();
      jest.spyOn(fixture.componentInstance.activeToolbarItemChange, 'emit');

      const estimateTakeoffCustomItem = fixture.debugElement.query(By.css('#estimateTakeoffCustomItem'))
        .nativeElement as HTMLAnchorElement;
      estimateTakeoffCustomItem.click();

      expect(fixture.componentInstance.activeToolbarItemChange.emit).toHaveBeenCalledWith(ToolbarOptions.CustomItem);
    });

    it('should emit assembliesTakeoffClicked when assemblies tab clicked', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.componentInstance.showAssembliesTakeoff = true;

      fixture.detectChanges();
      jest.spyOn(fixture.componentInstance.activeToolbarItemChange, 'emit');

      const assembliesTakeoff = fixture.debugElement.query(By.css('#assembliesTakeoff'))
        .nativeElement as HTMLAnchorElement;
      assembliesTakeoff.click();

      expect(fixture.componentInstance.activeToolbarItemChange.emit).toHaveBeenCalledWith(ToolbarOptions.Assemblies);
    });

    it('should emit estimateAssembliesTakeoffClicked when assemblies tab clicked', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.componentInstance.showEstimateAssembliesTakeoff = true;

      fixture.detectChanges();
      jest.spyOn(fixture.componentInstance.activeToolbarItemChange, 'emit');

      const estimateAssembliesTakeoff = fixture.debugElement.query(By.css('#estimateAssembliesTakeoff'))
        .nativeElement as HTMLAnchorElement;
      estimateAssembliesTakeoff.click();

      expect(fixture.componentInstance.activeToolbarItemChange.emit).toHaveBeenCalledWith(
        ToolbarOptions.EstimateAssemblies
      );
    });

    it('should emit recommendedTakeoffClicked when assemblies tab clicked', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.componentInstance.showRecommendedTakeoff = true;

      fixture.detectChanges();
      jest.spyOn(fixture.componentInstance.activeToolbarItemChange, 'emit');

      const recommendedTakeoff = fixture.debugElement.query(By.css('#recommendedTakeoff'))
        .nativeElement as HTMLAnchorElement;
      recommendedTakeoff.click();

      expect(fixture.componentInstance.activeToolbarItemChange.emit).toHaveBeenCalledWith(ToolbarOptions.Recommended);
    });

    it('should emit hvacTakeoffClicked when Ductwork tab clicked', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      fixture.componentInstance.showHvacTakeoff = true;

      fixture.detectChanges();
      jest.spyOn(fixture.componentInstance.activeToolbarItemChange, 'emit');

      const hvacTakeoff = fixture.debugElement.query(By.css('#hvacTakeoff')).nativeElement as HTMLAnchorElement;
      hvacTakeoff.click();

      expect(fixture.componentInstance.activeToolbarItemChange.emit).toHaveBeenCalledWith(ToolbarOptions.HVAC);
    });
  });

  describe('mep-split-window-drawing router-outlet', () => {
    [
      { allowCombinePrimaryDrawing: false, routerExpected: null },
      { allowCombinePrimaryDrawing: true, routerExpected: true },
    ].forEach((testData) => {
      it(`should ${
        testData.routerExpected === null ? 'not ' : ''
      }have a router-outlet with name mep-split-window-drawing when allowCombinePrimaryDrawing=${
        testData.allowCombinePrimaryDrawing
      }`, () => {
        const fixture = TestBed.createComponent(TakeoffToolbarComponent);
        const component = fixture.componentInstance;
        component.allowCombinePrimaryDrawing = testData.allowCombinePrimaryDrawing;
        fixture.detectChanges();

        const compiled = fixture.nativeElement;
        const routerOutlet = compiled.querySelector('router-outlet[name="mep-split-window-drawing"]');

        if (testData.routerExpected) {
          expect(routerOutlet).not.toBeNull();
        } else {
          expect(routerOutlet).toBeNull();
        }
      });
    });
  });

  describe('toggleChevronButton', () => {
    it('should toggle isChevronDown value from true to false', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      const component = fixture.componentInstance;
      component.isChevronDown.set(true);

      component.toggleChevronButton();

      expect(component.isChevronDown()).toBe(false);
    });

    it('should toggle isChevronDown value from false to true', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      const component = fixture.componentInstance;
      component.isChevronDown.set(false);

      component.toggleChevronButton();

      expect(component.isChevronDown()).toBe(true);
    });
  });
  describe('chevronImageName', () => {
    it('should update chevronImageName based on isChevronDown value', () => {
      const fixture = TestBed.createComponent(TakeoffToolbarComponent);
      const component = fixture.componentInstance;

      // Set initial value to true
      component.isChevronDown.set(true);
      expect(component.chevronImageName()).toBe('chevron_double_down');

      // Toggle to false
      component.toggleChevronButton();
      expect(component.chevronImageName()).toBe('chevron_double_up');

      // Toggle back to true
      component.toggleChevronButton();
      expect(component.chevronImageName()).toBe('chevron_double_down');
    });
  });
});
