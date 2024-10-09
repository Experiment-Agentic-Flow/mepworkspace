import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemLibraryToolbarComponent } from './item-library-toolbar.component';
import { StateService } from '../../application-services/state.service';
import { MockService } from 'ng-mocks';
import { Subject } from 'rxjs';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { ItemLibraryToolbarOptions } from '../../models/item-library-toolbar-options';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { By } from '@angular/platform-browser';
import { DxToolbarModule } from 'devextreme-angular';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CommonModule } from '@angular/common';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();
describe('ItemLibraryToolbarComponent', () => {
  let component: ItemLibraryToolbarComponent;
  let fixture: ComponentFixture<ItemLibraryToolbarComponent>;
  let stateService: StateService;

  beforeEach(async () => {
    stateService = MockService(StateService);
    stateService.featureTopazUserPricing$ = new Subject<boolean>();
    stateService.isUkLicenseFlag$ = new Subject<boolean>();

    await TestBed.configureTestingModule({
      imports: [
        CommonModule,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {},
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxToolbarModule,
        AngularSvgIconModule.forRoot(),
        HttpClientTestingModule,
        ItemLibraryToolbarComponent,
      ],
      providers: [{ provide: StateService, useValue: stateService }],
    }).compileComponents();

    TestBed.overrideComponent(ItemLibraryToolbarComponent, {
      set: {
        providers: [
          {
            provide: StateService,
            useValue: stateService,
          }
        ],
        imports: [TranslocoTestingModule, DxToolbarModule, AngularSvgIconModule, CommonModule],
      },
    });

    fixture = TestBed.createComponent(ItemLibraryToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    [
      { featureTopazUserPricing: true,  visibility: 'visible' },
      { featureTopazUserPricing: false,  visibility: 'not visible' }
    ].forEach((testCase) => {
      it(`should set Trimble Library tab ${testCase.visibility} if featureTopazUserPricing is ${testCase.featureTopazUserPricing}`, () => {
        (stateService.featureTopazUserPricing$ as Subject<boolean>).next(testCase.featureTopazUserPricing);

        const expectedVisibility = testCase.featureTopazUserPricing

        expect(component.showTrimbleLibrary).toBe(expectedVisibility);
      });
    });

    [
      {
        featureTopazUserPricing: true,
        library: 'TrimbleLibrary',
        libraryValue: 'trimble-library',
      },
      {
        featureTopazUserPricing: false,
        library: 'CustomLibrary',
        libraryValue: 'custom-library',
      },
    ].forEach((testCase) => {
      it(`should set activeToolbarItem to ${testCase.library} if featureTopazUserPricing is ${testCase.featureTopazUserPricing}`, () => {
        (stateService.featureTopazUserPricing$ as Subject<boolean>).next(testCase.featureTopazUserPricing);
        expect(component.activeToolbarItem).toBe(testCase.libraryValue);
      });
    });

    [true, false].forEach((isUkLicense) => {
      it(`should set isUkLicense from stateService.isUkLicenseFlag$ on ${isUkLicense}`, () => {
        (stateService.isUkLicenseFlag$ as Subject<boolean>).next(isUkLicense);
        expect(component.isUkLicense).toEqual(isUkLicense);
      });
    });
  });

  describe('Tab item visibility', () => {
    it('should show Trimble Library tab when showTrimbleLibrary is on true', async () => {
      component.showTrimbleLibrary = true;
      fixture.detectChanges();
      await fixture.whenStable();

      const trimbleLibraryTab = fixture.debugElement.query(By.css('#trimbleLibrary'));
      expect(trimbleLibraryTab).toBeTruthy();
    });

    it('should not show Trimble Library tab when showTrimbleLibrary is on false', () => {
      component.showTrimbleLibrary = false;
      fixture.detectChanges();

      const trimbleLibraryTab = fixture.debugElement.query(By.css('#trimbleLibrary'));
      expect(trimbleLibraryTab).toBeFalsy();
    });

    it('should always show Custom Library tab', () => {
      const debugElement = fixture.debugElement;
      const customLibraryTab = debugElement.query(By.css('#customLibrary'));
      expect(customLibraryTab).toBeTruthy();
    });
  });

  describe('SetActiveToolbarItem', () => {
    it('should set Trimble Library as active toolbar item when Trimble Library is visible and active toolbar item is TrimbleLibrary', async () => {
      component.showTrimbleLibrary = true;
      component.activeToolbarItem = ItemLibraryToolbarOptions.TrimbleLibrary;
      fixture.detectChanges();

      const activeToolbarItems = fixture.debugElement.queryAll(By.css('.active'));
      expect(activeToolbarItems.length).toEqual(1);
      expect((activeToolbarItems[0].nativeElement as HTMLElement).id).toEqual('trimbleLibrary');
    });

    it('should set Custom Library as active toolbar item when active toolbar item is CustomLibrary', () => {
      component.activeToolbarItem = ItemLibraryToolbarOptions.CustomLibrary;
      fixture.detectChanges();

      const activeToolbarItems = fixture.debugElement.queryAll(By.css('.active'));
      expect(activeToolbarItems.length).toEqual(1);
      expect((activeToolbarItems[0].nativeElement as HTMLElement).id).toEqual('customLibrary');
    });
  });

  describe('onItemLibraryToolbarItemClick', () => {
    it('should set activeToolbarItem to the clicked toolbar item', () => {
      component.onItemLibraryToolbarItemClick(ItemLibraryToolbarOptions.TrimbleLibrary);
      expect(component.activeToolbarItem).toBe(ItemLibraryToolbarOptions.TrimbleLibrary);
    });

    it('should emit the clicked toolbar item', () => {
      jest.spyOn(component.activeToolbarItemChange, 'emit');
      component.onItemLibraryToolbarItemClick(ItemLibraryToolbarOptions.CustomLibrary);
      expect(component.activeToolbarItemChange.emit).toHaveBeenCalledWith(ItemLibraryToolbarOptions.CustomLibrary);
    });
  });
});
