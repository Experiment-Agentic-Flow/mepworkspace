import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxToolbarModule } from 'devextreme-angular';
import { HvacTakeoffToolbarComponent } from './hvac-takeoff-toolbar.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { HvacTakeoffToolbarOptions } from '../../models/HvacTakeoffToolbarOptions';
import { validateDevExtremeLicense } from 'devextreme-validator'; 

validateDevExtremeLicense();

describe('HvacTakeoffToolbarComponent', () => {
  let component: HvacTakeoffToolbarComponent;
  let fixture: ComponentFixture<HvacTakeoffToolbarComponent>;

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
      declarations: [ HvacTakeoffToolbarComponent ],
      providers: [
        provideZoneChangeDetection()
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HvacTakeoffToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('SetActiveToolbarItem', () => {
    [
      { toolbarOption: HvacTakeoffToolbarOptions.Takeoff, expectedResult: "takeoffDetails" },
      { toolbarOption: HvacTakeoffToolbarOptions.Dimensions, expectedResult: "dimensionDetails" }
    ].forEach((testCase) => {
      it(`should set the active tool bar option to ${testCase.toolbarOption} if activeToolbarOption is ${testCase.toolbarOption}`, async () => {
        const fixture = TestBed.createComponent(HvacTakeoffToolbarComponent);        
        fixture.componentInstance.activeToolbarOption = testCase.toolbarOption;
        fixture.detectChanges();
        await fixture.whenStable();

        const activeToolbarItems = fixture.debugElement.queryAll(By.css('.active'));

        expect(activeToolbarItems.length).toEqual(1);
        expect((activeToolbarItems[0].nativeElement as HTMLElement).id).toEqual(testCase.expectedResult);
      });
    });
  });

  describe('onHvacTakeoffToolbarItemClick', () => {
    it('should emit an activeToolbarOptionChange event with toolbar option clicked', () => {
      fixture = TestBed.createComponent(HvacTakeoffToolbarComponent);
      component = fixture.componentInstance;
      jest.spyOn(component.activeToolbarOptionChange, 'emit');
      fixture.detectChanges();
      
      component.onHvacTakeoffToolbarItemClick(HvacTakeoffToolbarOptions.Takeoff);
      
      expect(component.activeToolbarOptionChange.emit).toHaveBeenCalledWith(HvacTakeoffToolbarOptions.Takeoff);
    });
  });

  describe('get toolbarOptions', () => {
    it('should return the HvacTakeoffToolbarOptions enumerator', async () => {
      const fixture = TestBed.createComponent(HvacTakeoffToolbarComponent);
      const component = fixture.componentInstance;
      const value = component.toolbarOptions;

      expect(typeof value).toBe(typeof HvacTakeoffToolbarOptions);
    });
  });
});
