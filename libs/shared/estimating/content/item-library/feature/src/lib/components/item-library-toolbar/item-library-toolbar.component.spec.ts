import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxToolbarModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MockService } from 'ng-mocks';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { of } from 'rxjs';
import { ItemLibraryToolbarOptions } from '../../models/item-library-toolbar-options';
import { ItemLibraryToolbarComponent } from './item-library-toolbar.component';

validateDevExtremeLicense();
describe('ItemLibraryToolbarComponent', () => {
  let component: ItemLibraryToolbarComponent;
  let fixture: ComponentFixture<ItemLibraryToolbarComponent>;
  let featureFlagsApi: FeatureFlagsApi;

  beforeEach(async () => {
    jest.resetAllMocks();

    featureFlagsApi = MockService(FeatureFlagsApi, {
      isUkLicenseFlag$: of(false),
    });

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
      providers: [
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    TestBed.overrideComponent(ItemLibraryToolbarComponent, {
      set: {
        providers: [],
        imports: [TranslocoTestingModule, DxToolbarModule, AngularSvgIconModule, CommonModule],
      },
    });
  });
  function initComponent() {
    fixture = TestBed.createComponent(ItemLibraryToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    [true, false].forEach((isUkLicense) => {
      it(`should set isUkLicense on ${isUkLicense}`, () => {
        featureFlagsApi.isUkLicenseFlag$ = of(isUkLicense);

        initComponent();

        expect(component.isUkLicense).toEqual(isUkLicense);
      });
    });
  });

  describe('Tab item visibility', () => {
    it('should show Trimble Library tab', async () => {
      initComponent();

      fixture.detectChanges();
      await fixture.whenStable();

      const trimbleLibraryTab = fixture.debugElement.query(By.css('#trimbleLibrary'));
      expect(trimbleLibraryTab).toBeTruthy();
    });

    it('should show Custom Library tab', () => {
      initComponent();

      const debugElement = fixture.debugElement;
      const customLibraryTab = debugElement.query(By.css('#customLibrary'));
      expect(customLibraryTab).toBeTruthy();
    });
  });

  describe('SetActiveToolbarItem', () => {
    it('should set Trimble Library as active toolbar item when active toolbar item is TrimbleLibrary', async () => {
      initComponent();

      component.activeToolbarItem = ItemLibraryToolbarOptions.TrimbleLibrary;
      fixture.detectChanges();

      const activeToolbarItems = fixture.debugElement.queryAll(By.css('.active'));
      expect(activeToolbarItems.length).toEqual(1);
      expect((activeToolbarItems[0].nativeElement as HTMLElement).id).toEqual('trimbleLibrary');
    });

    it('should set Custom Library as active toolbar item when active toolbar item is CustomLibrary', () => {
      initComponent();

      component.activeToolbarItem = ItemLibraryToolbarOptions.CustomLibrary;
      fixture.detectChanges();

      const activeToolbarItems = fixture.debugElement.queryAll(By.css('.active'));
      expect(activeToolbarItems.length).toEqual(1);
      expect((activeToolbarItems[0].nativeElement as HTMLElement).id).toEqual('customLibrary');
    });
  });

  describe('onItemLibraryToolbarItemClick', () => {
    it('should set activeToolbarItem to the clicked toolbar item', () => {
      initComponent();

      component.onItemLibraryToolbarItemClick(ItemLibraryToolbarOptions.TrimbleLibrary);
      expect(component.activeToolbarItem).toBe(ItemLibraryToolbarOptions.TrimbleLibrary);
    });

    it('should emit the clicked toolbar item', () => {
      initComponent();

      jest.spyOn(component.activeToolbarItemChange, 'emit');
      component.onItemLibraryToolbarItemClick(ItemLibraryToolbarOptions.CustomLibrary);
      expect(component.activeToolbarItemChange.emit).toHaveBeenCalledWith(ItemLibraryToolbarOptions.CustomLibrary);
    });
  });
});
