import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadComponent } from './load.component';
import { LoadFacade } from '../../../../../data-access/src';
import { RouterModule } from '@angular/router';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MockService } from 'ng-mocks';
import { provideMockStore } from '@ngrx/store/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { NumberWithUnitsPipe } from '../../../../../../common/pipes/numberWithUnits.pipe';
import { LOCALE_ID, provideZoneChangeDetection } from '@angular/core';
import { registerLocaleData } from '@angular/common';

import localeDe from '@angular/common/locales/de';
import localeNl from '@angular/common/locales/nl';

describe('LoadComponent', () => {
  let component: LoadComponent;
  let fixture: ComponentFixture<LoadComponent>;
  let loadFacadeStub: LoadFacade;

  beforeEach(async () => {
    loadFacadeStub = MockService(LoadFacade);
    await TestBed.configureTestingModule({
      imports: [
        LoadComponent,
        BrowserAnimationsModule,
        RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      providers: [{ provide: LoadFacade, loadFacadeStub }, provideMockStore(),
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });
   
  function createComponent(){
    fixture = TestBed.createComponent(LoadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });
});

describe('NumberWithUnitsPipe', () => {
  it('should format decimal separator as dot for en-GB', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: LOCALE_ID, useValue: 'en-GB' },
        NumberWithUnitsPipe
      ]
    });
    const pipe = TestBed.inject(NumberWithUnitsPipe) as NumberWithUnitsPipe;
    expect(pipe.transform('1234.56 m')).toBe('1,234.56 m');
  });

  it('should format decimal separator as comma for de', () => {
    registerLocaleData(localeDe, 'de');
    TestBed.configureTestingModule({
      providers: [
        { provide: LOCALE_ID, useValue: 'de' },
        NumberWithUnitsPipe
      ]
    });
    const pipe = TestBed.inject(NumberWithUnitsPipe) as NumberWithUnitsPipe;
    expect(pipe.transform('1234.56 m')).toBe('1.234,56 m');
  });
  
  it('should format decimal separator as comma for nl', () => {
    registerLocaleData(localeNl, 'nl');
    TestBed.configureTestingModule({
      providers: [
        { provide: LOCALE_ID, useValue: 'nl' },
        NumberWithUnitsPipe
      ]
    });
    const pipe = TestBed.inject(NumberWithUnitsPipe) as NumberWithUnitsPipe;
    expect(pipe.transform('1234.56 m')).toBe('1.234,56 m');
  });
});
