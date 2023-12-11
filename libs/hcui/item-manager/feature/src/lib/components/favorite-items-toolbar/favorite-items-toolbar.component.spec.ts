import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxToolbarModule } from 'devextreme-angular';
import { FavoriteToolbarOptions } from '../../models/FavoriteToolbarOptions';
import { FavoriteItemsToolbarComponent } from './favorite-items-toolbar.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('FavoriteItemsToolbarComponent', () => {
  let component: FavoriteItemsToolbarComponent;
  let fixture: ComponentFixture<FavoriteItemsToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        DxToolbarModule,
        AngularSvgIconModule.forRoot(),
        HttpClientTestingModule,

      ],
      declarations: [ FavoriteItemsToolbarComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FavoriteItemsToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onFavoritesToolbarItemClick', () => {
    it('should set the activeToolBarItem to Library parameter and emit an activeToolBarChange event with toolbar item library when FavoriteToolbarOptions.Library is the item clicked', () => {
      spyOn(component.activeToolbarItemChange, 'emit');
      
      component.onFavoritesToolbarItemClick(FavoriteToolbarOptions.Library);

      expect(component.activeToolbarItem).toEqual(FavoriteToolbarOptions.Library);
      expect(component.activeToolbarItemChange.emit).toHaveBeenCalledWith(FavoriteToolbarOptions.Library);
    });
  });

  describe('SetActiveToolbarItem', () => {
    [
      { toolbarOption: FavoriteToolbarOptions.Library, expectedResult: "librarySearch" },
      { toolbarOption: FavoriteToolbarOptions.Assemblies, expectedResult: "assembliesSearch" }
    ].forEach((testCase) => {
      it(`should set the active tool bar item to ${testCase.toolbarOption} if FavoriteToolbarOption is ${testCase.toolbarOption}`, async () => {
        const fixture = TestBed.createComponent(FavoriteItemsToolbarComponent);
        fixture.componentInstance.showAssemblies = true;
        fixture.componentInstance.activeToolbarItem = testCase.toolbarOption;
        fixture.detectChanges();
        await fixture.whenStable();

        const activeToolbarItems = fixture.debugElement.queryAll(By.css('.active'));

        expect(activeToolbarItems.length).toEqual(1);
        expect((activeToolbarItems[0].nativeElement as HTMLElement).id).toEqual(testCase.expectedResult);
      });
    });
  });

  describe('ShowAssemblies', () => {
    it(`should show the assemblies tab if showAsemblies is true`, async () => {
      const fixture = TestBed.createComponent(FavoriteItemsToolbarComponent);
      fixture.componentInstance.showAssemblies = true;
      fixture.detectChanges();
      await fixture.whenStable();
     
      const assembliesTab = fixture.debugElement.query(By.css('#assembliesSearch'));

      expect(assembliesTab).toBeTruthy();
    });

    it(`should not show the assemblies tab if showAsemblies is false`, async () => {
      const fixture = TestBed.createComponent(FavoriteItemsToolbarComponent);
      fixture.componentInstance.showAssemblies = false;
      fixture.detectChanges();
      await fixture.whenStable();
     
      const assembliesTab = fixture.debugElement.query(By.css('#assembliesSearch'));

      expect(assembliesTab).toBeFalsy();
    });
  });

  describe('get toolbarOptions', () => {
    it('should return the FavoriteToolbarOptions enumerator', async () => {
      const value = component.toolbarOptions;

      expect(typeof value).toBe(typeof FavoriteToolbarOptions);
    });
  });
});
