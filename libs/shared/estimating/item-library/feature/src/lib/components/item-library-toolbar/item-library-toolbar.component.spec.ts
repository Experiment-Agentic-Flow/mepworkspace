import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemLibraryToolbarComponent } from './item-library-toolbar.component';
import { StateService } from '../../application-services/state.service';
import { MockService } from 'ng-mocks';
import { Subject } from 'rxjs';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { ItemLibraryToolbarOptions } from '../../models/item-library-toolbar-options';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxToolbarModule } from 'devextreme-angular';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('ItemLibraryToolbarComponent', () => {
  let component: ItemLibraryToolbarComponent;
  let fixture: ComponentFixture<ItemLibraryToolbarComponent>;
  let stateService: StateService;

  beforeEach(async () => {
    stateService = MockService(StateService);
    stateService.featureTopazUserPricing$ = new Subject<boolean>();

    await TestBed.configureTestingModule({
      imports: [
        ItemLibraryToolbarComponent,        
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxToolbarModule,
        AngularSvgIconModule.forRoot(),
        HttpClientTestingModule,
      ],
      providers: [{ provide: StateService, useValue: stateService }],
    }).compileComponents();

    fixture = TestBed.createComponent(ItemLibraryToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    [true, false].forEach((featureTopazUserPricing) => {
      it(`should set Trimble Library tab is visible ${featureTopazUserPricing}`, () => {
        (stateService.featureTopazUserPricing$ as Subject<boolean>).next(featureTopazUserPricing);
        expect(component.showTrimbleLibrary).toBe(featureTopazUserPricing);
      });
    });

    it('should set activeToolbarItem to TrimbleLibrary if featureTopazUserPricing is true', () => {
      (stateService.featureTopazUserPricing$ as Subject<boolean>).next(true);
      expect(component.activeToolbarItem).toBe(ItemLibraryToolbarOptions.TrimbleLibrary);
    });

    it('should set activeToolbarItem to CustomLibrary if featureTopazUserPricing is false', () => {
      (stateService.featureTopazUserPricing$ as Subject<boolean>).next(false);
      expect(component.activeToolbarItem).toBe(ItemLibraryToolbarOptions.CustomLibrary);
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
