import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { AddAlternateItemComponent } from './add-alternate-item.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { ContentSearchComponent } from '@hcworkspace/shared/content/unified-search/feature';
import { MockComponent } from 'ng-mocks';
import { Router } from '@angular/router';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';

describe('AddAlternateItemComponent', () => {
  let component: AddAlternateItemComponent;
  let fixture: ComponentFixture<AddAlternateItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        RouterTestingModule,
      ],
      declarations: [
        AddAlternateItemComponent,
        MockComponent(ContentSearchComponent),
        MockComponent(MepBreadcrumbComponent),
      ],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(AddAlternateItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onContentSearchReady', () => {
    it('should call the method onContentSearchReady', () => {
      const fixture = TestBed.createComponent(AddAlternateItemComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const options: any = {
        api: {
          events: {
            searchItemsAdded$: of({
              providerKey: 'Alt_Items-Provider-key',
              data: [
                {
                  id: 178,
                  resUpc: 10506,
                  description: 'description-1-2',
                  resManufacturer: 'manufacturer-1-2',
                  resManufacturerCatalogCode: 'EMTELB1-1/2X30-1-2',
                  size: '1"',
                  price: 139,
                },
                {
                  id: 167,
                  resUpc: 18939,
                  description: 'description-1-3',
                  resManufacturer: 'manufacturer-1-3',
                  resManufacturerCatalogCode: 'EMTELB1-1/2X30-1-3',
                  size: '1"',
                  price: 120,
                },
              ],
            }),
          },
        },
      };
      const altItems = [
        {
          id: 11,
          qty: null,
          reqUpc: null,
          reqManufacturer: '',
          parentRequestManufacturer: 'Industry-1',
          reqManufacturerCatalogCode: '',
          alt: null,
          resUpc: 12345,
          resManufacturer: 'ArlingtonIndustries 11',
          parentResponseManufacturer: 'ArlingtonIndustries',
          resManufacturerCatalogCode: 'SG38',
          description: '1/8 Saddle Grip-1',
          price: 14,
          uom: 'M',
          matchStatus: '',
          parentMatchStatus: 'Main Price',
          responseStatus: '',
          parentResponseStatus: 'Alternate Match',
          alternateSource: 'Trimble',
          parentId: 1001,
        },
      ];
      const localStorageData = JSON.stringify({
        altItems: altItems,
      });
      window.localStorage.getItem = jasmine.createSpy('getItem').and.returnValue(localStorageData);
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      component.onContentSearchReady(options);
      expect(router.navigate).toHaveBeenCalledWith(['/jobAnalysis/priceRequestDetails/alternateItemManagement'], {
        state: {
          data: {
            altItems: [
              {
                id: 1,
                qty: null,
                reqUpc: null,
                reqManufacturer: '',
                parentRequestManufacturer: 'Industry-1',
                reqManufacturerCatalogCode: '',
                alt: null,
                resUpc: 12345,
                resManufacturer: 'ArlingtonIndustries 11',
                parentResponseManufacturer: 'ArlingtonIndustries',
                resManufacturerCatalogCode: 'SG38',
                description: '1/8 Saddle Grip-1',
                price: 14,
                uom: 'M',
                matchStatus: '',
                parentMatchStatus: 'Main Price',
                responseStatus: '',
                parentResponseStatus: 'Alternate Match',
                alternateSource: 'Trimble',
                parentId: 1001,
              },
              {
                id: 2,
                resUpc: 10506,
                description: 'description-1-2',
                resManufacturer: 'manufacturer-1-2',
                resManufacturerCatalogCode: 'EMTELB1-1/2X30-1-2',
                size: '1"',
                price: 139,
                alternateSource: 'Custom',
              },
              {
                id: 3,
                resUpc: 18939,
                description: 'description-1-3',
                resManufacturer: 'manufacturer-1-3',
                resManufacturerCatalogCode: 'EMTELB1-1/2X30-1-3',
                size: '1"',
                price: 120,
                alternateSource: 'Custom',
              },
            ],
          },
        },
      });
    });
  });
});
