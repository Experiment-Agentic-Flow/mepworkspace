import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { SettingsComponent } from './settings.component';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { EMPTY, of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

describe('SettingsComponent', () => {
  let component: SettingsComponent;
  let fixture: ComponentFixture<SettingsComponent>;
  let dialogServiceStub: MepDialogService;

  const translocoServiceStub: TranslocoService = <any>{
    translate(value: any) {
      return value;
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

  const settingsClickMockData = [
    {
      type: 'notification',
      expected: true,
    },
    {
      type: 'integration',
      expected: false,
    },
  ];

  dialogServiceStub = MockService(MepDialogService, {
    customDialog: () => ({
      afterClosed$: EMPTY,
    }),
  });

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
      ],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: MepDialogService, useFactory: () => dialogServiceStub },
        provideZoneChangeDetection(),
      ],
      declarations: [SettingsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onSettingsClick', () => {
    settingsClickMockData.forEach((testData) => {
      it('should call onSettingsClick method', () => {
        const fixture = TestBed.createComponent(SettingsComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        const onSettingsClickSpy = spyOn(component, 'onSettingsClick').and.callThrough();
        component.onSettingsClick(testData.type);
        expect(onSettingsClickSpy).toHaveBeenCalled();
        expect(component.isNotificationSettingsVisible).toEqual(testData.expected);
      });
    });
  });

  describe('canDeactivate', () => {
    [true, false].forEach((dialogReturnValue) => {
      it('should call canDeactivate method', () => {
        const fixture = TestBed.createComponent(SettingsComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        spyOn(dialogServiceStub, 'cancelWarningConfirmation').and.returnValue({
          afterClosed$: of(dialogReturnValue),
        });
        const canDeactivateSpy = spyOn(component, 'canDeactivate').and.callThrough();
        const result = component.canDeactivate();
        result.then((value) => {
          expect(canDeactivateSpy).toHaveBeenCalled();
          expect(value).toEqual(dialogReturnValue);
        });
      });
    });
  });
});
