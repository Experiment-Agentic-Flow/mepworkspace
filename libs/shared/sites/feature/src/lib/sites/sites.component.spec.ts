import { ConfirmationDialog } from '@hcworkspace/shared/ui';
import { waitForAsync, ComponentFixture, TestBed, tick, fakeAsync } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SitesFacade } from '@hcworkspace/shared/sites/data-access';
import { Site } from '@hcworkspace/data-models/estimate-models';
import { UiCommonTestDoublesModule } from '@hcworkspace/ui-common';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxDataGridModule } from 'devextreme-angular';
import { using } from 'jasmine-test-cases';
import { EMPTY, Observable, of } from 'rxjs';
import { SitesComponent } from './sites.component';
import { RouterTestingModule } from '@angular/router/testing';
import { StateService } from '../application-services/state.service';

describe('SitesComponent', () => {
  let component: SitesComponent;
  let fixture: ComponentFixture<SitesComponent>;
  let sitesFacadeStub: SitesFacade;
  let sitesStateServiceStub: StateService;
  
  sitesStateServiceStub = <any> {
    featureNewApplicationNavigation$: EMPTY
  };
  
  const testSite: Site = {
    id: '123',
    name: 'test',
    addressLine1: 'testAddress1',
    addressLine2: 'testAddress2',
    city: 'testCity',
    stateProvince: 'testStateprovince',
    postalCode: 'testPostalCode',
    country: 'testCountry',
  };

  const sites: Site[] = [testSite];

  const testSiteCountryTranslation: Site = {
    id: '5819',
    name: 'Name',
    addressLine1: 'AddLine1',
    addressLine2: 'AddLine2',
    city: 'City',
    stateProvince: 'Region',
    postalCode: 'Zip',
    country: 'DE',
  };

  const emptySite: Site = {
    id: '',
    name: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    stateProvince: '',
    postalCode: '',
    country: '',
  };

  sitesFacadeStub = <any>{
    openPanel() {},
    closePanel() {},
    saveSite(site) {},
    deleteSite(site) {},
    get sites$() {
      return of(sites);
    },
    get isPanelOpen$() {
      return of(false);
    },
    get isSpinnerVisible$() {
      return of(false);
    },
    get siteFormAlteredStatus$() {
      return of(false);
    },
  };

  const mockedTranslationMap = {
    Countryity: 'Test',
    DE: 'Test',
  };

  const translocoServiceStub: TranslocoService = <any>{
    translate() {
      return 'Countryity';
    },
    translateObject() {
      return mockedTranslationMap;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['ro-ro'],
      defaultLang: 'ro-ro',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  const confirmationDialogStub: ConfirmationDialog = <any>{
    deleteConfirmation()  {
      return { afterClosed$: of(undefined)}
    },
    quitCreateConfirmation(){
      return { afterClosed$: of(undefined)}
    },
    quitEditConfirmation(){
      return { afterClosed$: of(undefined)}
    },
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, UiCommonTestDoublesModule, TranslocoTestingModule, RouterTestingModule],
      declarations: [SitesComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: SitesFacade, useValue: sitesFacadeStub },
        { provide: StateService, useValue: sitesStateServiceStub },
        { provide: ConfirmationDialog, useFactory: () => confirmationDialogStub },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SitesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set new application navigation observable based on new application feature from state service', (done: DoneFn) => {
    const stateService = TestBed.inject(StateService);
    stateService.featureNewApplicationNavigation$ = of(true);
    const newNavigationValues = [];

    const fixture = TestBed.createComponent(SitesComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.isNewApplicationNavigationEnabled$.subscribe((value) => {
      newNavigationValues.push(value);
      done();
    });
    expect(newNavigationValues.length).toBe(1);
    expect(newNavigationValues[0]).toEqual(true);
  });
  
  it('should load all sites', waitForAsync(() => {
    fixture.whenStable().then(() => {
      let emits: Site[];
      component.sites$.subscribe((data) => {
        emits = data;
      });
      expect(emits).toEqual(sites);
    });
  }));

  it('should reset sites panel when alter action succeed', () => {
    spyOnProperty(sitesFacadeStub, 'siteFormAlteredStatus$').and.returnValue(of(true));

    fixture = TestBed.createComponent(SitesComponent);
    component = fixture.componentInstance;

    const sitesPanelComponent = jasmine.createSpyObj('SitesPanelComponent', ['reset']);
    component.sitesPanel = sitesPanelComponent;

    fixture.detectChanges();

    expect(sitesPanelComponent.reset).toHaveBeenCalled();
  });

  it('should not reset sites panel when alter action failed', () => {
    spyOnProperty(sitesFacadeStub, 'siteFormAlteredStatus$').and.returnValue(of(false));

    fixture = TestBed.createComponent(SitesComponent);
    component = fixture.componentInstance;

    const sitesPanelComponent = jasmine.createSpyObj('SitesPanelComponent', ['reset']);
    component.sitesPanel = sitesPanelComponent;

    fixture.detectChanges();

    expect(sitesPanelComponent.reset).not.toHaveBeenCalled();
  });

  using
    .cases(
      ['AddLine1', 'AddLine2', 'City', 'Region', 'Zip', 'Countryity'],
      ['AddLine1', 'AddLine2', '', 'Region', 'Zip', 'Countryity'],
      [null, 'AddLine2', 'City', 'Region', 'Zip', 'Countryity']
    )
    .it(
      'should compose site address from all address details',
      (addressLine1, addressLine2, city, stateProvince, postalCode, country) => {
        const site = {
          addressLine1: addressLine1,
          addressLine2: addressLine2,
          city: city,
          stateProvince: stateProvince,
          postalCode: postalCode,
          country: country,
        };
        const expectedAddress = [addressLine1, addressLine2, city, stateProvince, postalCode, country]
          .filter(Boolean)
          .join(', ');

        const address = component.composeSiteAddress(site as any);

        expect(address).toEqual(expectedAddress);
      }
    );

  using
    .cases(
      [NaN, 'AddLine2', 'City', 'Region', 'Zip', 'Countryity'],
      ['AddLine1', 'AddLine2', '', 'Region', 'Zip', 'Countryity'],
      [null, 'AddLine2', 'City', 'Region', 'Zip', 'Countryity'],
      [undefined, 'AddLine2', 'City', 'Region', 'Zip', 'Countryity'],
      [455, 'AddLine2', 'City', 'Region', 'Zip', 'Countryity']
    )
    .it(
      'should correctly compose site address skipping the undefined address details without adding consecutive commas',
      (addressLine1, addressLine2, city, stateProvince, postalCode, country) => {
        const site = {
          addressLine1: addressLine1,
          addressLine2: addressLine2,
          city: city,
          stateProvince: stateProvince,
          postalCode: postalCode,
          country: country,
        };

        const address = component.composeSiteAddress(site as any);

        expect(/([,])\1{1,}/.test(address)).toEqual(false);
      }
    );

  it('should navigate to site details page when the create new button is pressed', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');

    component.createNewSite();

    expect(router.navigate).toHaveBeenCalledWith(['sites/details']);
  });

  it('should compose site address from all address details and translate country code', () => {
    const translatedCountry = 'Germany';
    const site = testSiteCountryTranslation;
    const expectedAddress = ['AddLine1', 'AddLine2', 'City', 'Region', 'Zip', translatedCountry]
      .filter(Boolean)
      .join(', ');

    const translocoService = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate').and.returnValue('Germany');

    const address = component.composeSiteAddress(site as any);

    expect(address).toEqual(expectedAddress);
    expect(translationSpy).toHaveBeenCalledTimes(1);
  });

  using
    .cases(
      ['AddLine1', 'AddLine2', 'City', 'Region', 'Zip', 'France', ''],
      ['AddLine1', 'AddLine2', 'City', 'Region', 'Zip', '', ''],
      ['AddLine1', 'AddLine2', 'City', 'Region', 'Zip', undefined, ''],
      ['AddLine1', 'AddLine2', 'City', 'Region', 'Zip', null, '']
    )
    .it(
      'should not translate country value if it is not a country code and should return an empty string',
      (addressLine1, addressLine2, city, stateProvince, postalCode, country, translatedCountry) => {
        const site = {
          addressLine1: addressLine1,
          addressLine2: addressLine2,
          city: city,
          stateProvince: stateProvince,
          postalCode: postalCode,
          country: country,
        };
        const expectedAddress = [addressLine1, addressLine2, city, stateProvince, postalCode, translatedCountry]
          .filter(Boolean)
          .join(', ');

        const translocoService = TestBed.inject(TranslocoService);
        const translationSpy = spyOn(translocoService, 'translate');

        const address = component.composeSiteAddress(site as any);

        expect(address).toEqual(expectedAddress);
        expect(translationSpy).toHaveBeenCalledTimes(0);
      }
    );

  it('should navigate to details page for selected site', () => {
    const selectedId = '__test__';
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');
    const event = {
      data: { id: selectedId },
    };
    component.editSelectedSite(event);
    expect(router.navigate).toHaveBeenCalledWith(['sites/details'], { queryParams: { id: selectedId } });
  });

  it('onOpenSitesPanel should open the sites panel', () => {
    spyOn(sitesFacadeStub, 'openPanel');

    component.onOpenSitesPanel();

    expect(sitesFacadeStub.openPanel).toHaveBeenCalledTimes(1);
  });

  it('onOpenSitesPanel should reset the selected site', () => {
    const expectedSite: Site = emptySite;

    component.onOpenSitesPanel();

    expect(component.selectedSite).toEqual(expectedSite);
  });

  it('onCloseSitesPanel should close the sites panel', () => {
    spyOn(sitesFacadeStub, 'closePanel');

    component.onCloseSitesPanel();

    expect(sitesFacadeStub.closePanel).toHaveBeenCalledTimes(1);
  });

  it('onSaveSite should save the site', () => {
    const site: Site = testSite;
    spyOn(sitesFacadeStub, 'saveSite');

    component.onSaveSite(site);

    expect(sitesFacadeStub.saveSite).toHaveBeenCalledTimes(1);
    expect(sitesFacadeStub.saveSite).toHaveBeenCalledWith(site);
  });

  it('openSitePanelForEdit should call the site facade for openPanel', () => {
    spyOn(sitesFacadeStub, 'openPanel');
    const receivedData = {
      data: null,
    };

    component.openSitePanelForEdit(receivedData);
    fixture.detectChanges();

    expect(sitesFacadeStub.openPanel).toHaveBeenCalledTimes(1);
  });

  it('openSitePanelForEdit should set the selectedSite to the given value', () => {
    const expectedSite: Site = testSite;
    const receivedData = {
      data: expectedSite,
    };

    component.openSitePanelForEdit(receivedData);
    fixture.detectChanges();

    expect(component.selectedSite).toEqual(expectedSite);
  });

  it('onDeleteSite should call the site facade with delete action', () => {
    const expectedSiteId = 'deleteId';
    spyOn(sitesFacadeStub, 'deleteSite');

    component.onDeleteSite(expectedSiteId);

    expect(sitesFacadeStub.deleteSite).toHaveBeenCalledTimes(1);
    expect(sitesFacadeStub.deleteSite).toHaveBeenCalledWith(expectedSiteId);
  });

  using.cases([true], [false]).it('onSiteFormChanged should set isEdit to the given value', (testValue) => {
    const testFormChange = {
      isChangedForm: true,
      isEdit: testValue,
    };

    component.onSiteFormChanged(testFormChange);

    expect(component.isEdit).toEqual(testValue);
  });

  using.cases([true], [false]).it('onSiteFormChanged should set isChangedForm to the given value', (testValue) => {
    const testFormChange = {
      isChangedForm: testValue,
      isEdit: true,
    };

    component.onSiteFormChanged(testFormChange);

    expect(component.isFormChanged).toEqual(testValue);
  });

  it('quitDialog should call quitEditConfirmation when isEdit is true', () => {
    component.isEdit = true;
    const confirmationService = TestBed.inject(ConfirmationDialog);
    const editConfirmationSpy = spyOn(confirmationService, 'quitEditConfirmation');
    const createConfirmationSpy = spyOn(confirmationService, 'quitCreateConfirmation');
    fixture.detectChanges();

    component.quitDialog();

    expect(editConfirmationSpy).toHaveBeenCalledTimes(1);
    expect(createConfirmationSpy).toHaveBeenCalledTimes(0);
  });

  it('quitDialog should call quitCreateConfirmation when isEdit is false', () => {
    component.isEdit = false;

    const confirmationService = TestBed.inject(ConfirmationDialog);
    const editConfirmationSpy = spyOn(confirmationService, 'quitEditConfirmation');
    const createConfirmationSpy = spyOn(confirmationService, 'quitCreateConfirmation');
    fixture.detectChanges();

    component.quitDialog();

    expect(editConfirmationSpy).toHaveBeenCalledTimes(0);
    expect(createConfirmationSpy).toHaveBeenCalledTimes(1);
  });

  describe('canDeactivate', () => {
    it('should return true when isFormChanged is false', () => {
      component.isFormChanged = false;
      fixture.detectChanges();
  
      const result = component.canDeactivate();
  
      expect(result).toBeTruthy();
    });
  
    it('should call closePanel when isFormChanged is false', () => {
      component.isFormChanged = false;
      spyOn(sitesFacadeStub, 'closePanel');
  
      component.canDeactivate();
  
      expect(sitesFacadeStub.closePanel).toHaveBeenCalledTimes(1);
    });
  
    using.cases([true], [false]).it(
      'should return false when isFormChanged is true and confirmationDialog returns false',
      fakeAsync((isEdit) => {
        const formChanged = {
          isChangedForm: true,
          isEdit: isEdit,
        };
        const confirmationDialog = TestBed.inject(ConfirmationDialog);
        component.onSiteFormChanged(formChanged);
        fixture.detectChanges();
        let confirmSpy;
        if (isEdit){
          confirmSpy = spyOn(confirmationDialog, 'quitEditConfirmation').and.returnValue({afterClosed$: of(false)});
         }
         else{
          confirmSpy = spyOn(confirmationDialog, 'quitCreateConfirmation').and.returnValue({afterClosed$: of(false)});
         }
  
        const result$ = component.canDeactivate() as Observable<boolean>;
        tick(1000);
  
        expect(confirmSpy).toHaveBeenCalled();
        result$.subscribe((result) => {
          fixture.detectChanges();
          expect(result).toBeFalsy();
        });
      })
    );
  
    using.cases([true], [false]).it(
      'should return true when isFormChanged is true and confirmationDialog returns true',
      fakeAsync((isEdit) => {
        const formChanged = {
          isChangedForm: true,
          isEdit: isEdit,
        };
        const confirmationDialog = TestBed.inject(ConfirmationDialog);
        component.onSiteFormChanged(formChanged);
        fixture.detectChanges();
        
        let confirmSpy;
        if (isEdit){
          confirmSpy = spyOn(confirmationDialog, 'quitEditConfirmation').and.returnValue({afterClosed$: of(true)});
         }
         else{
          confirmSpy = spyOn(confirmationDialog, 'quitCreateConfirmation').and.returnValue({afterClosed$: of(true)});
         }
        
  
        const result$ = component.canDeactivate() as Observable<boolean>;
        tick(1000);
  
        expect(confirmSpy).toHaveBeenCalled();
        result$.subscribe((result) => {
          fixture.detectChanges();
          expect(result).toBeTruthy();
        });
      })
    );
  
    using.cases([true], [false]).it(
      'should call closePanel when isFormChanged is true and confirmationDialog returns true',
      fakeAsync((isEdit) => {
        const formChanged = {
          isChangedForm: true,
          isEdit: isEdit,
        };
        const confirmationDialog = TestBed.inject(ConfirmationDialog);
        component.onSiteFormChanged(formChanged);
        fixture.detectChanges();
  
        let confirmSpy;
        if (isEdit){
          confirmSpy = spyOn(confirmationDialog, 'quitEditConfirmation').and.returnValue({afterClosed$: of(true)});
         }
         else{
          confirmSpy = spyOn(confirmationDialog, 'quitCreateConfirmation').and.returnValue({afterClosed$: of(true)});
         }
        spyOn(sitesFacadeStub, 'closePanel').and.callThrough();
  
        component.canDeactivate() as Observable<boolean>;
        tick(1000);
  
        expect(confirmSpy).toHaveBeenCalled();
        expect(sitesFacadeStub.closePanel).toHaveBeenCalledTimes(1);
      })
    );
  
    using.cases([true], [false]).it(
      'should not call closePanel when isFormChanged is true and confirmationDialog returns false',
      fakeAsync((isEdit) => {
        const formChanged = {
          isChangedForm: true,
          isEdit: isEdit,
        };
        const confirmationDialog = TestBed.inject(ConfirmationDialog);
        component.onSiteFormChanged(formChanged);
        fixture.detectChanges();
  
        let confirmSpy;
        if (isEdit){
          confirmSpy = spyOn(confirmationDialog, 'quitEditConfirmation').and.returnValue({afterClosed$: of(false)});
         }
         else{
          confirmSpy = spyOn(confirmationDialog, 'quitCreateConfirmation').and.returnValue({afterClosed$: of(false)});
         }
  
        spyOn(sitesFacadeStub, 'closePanel').and.callThrough();
  
        component.canDeactivate() as Observable<boolean>;
        tick(1000);
  
        expect(confirmSpy).toHaveBeenCalled();
        expect(sitesFacadeStub.closePanel).toHaveBeenCalledTimes(0);
      })
    );
  });

 
});
