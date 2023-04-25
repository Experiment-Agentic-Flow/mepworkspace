import { Metal, Standard } from '@hcworkspace/shared/hvac/standards/model';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxPopupTestDoubleComponent } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { StandardsComponent } from './standards.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { DxTemplateModule } from 'devextreme-angular';
import { DialogParametersManager } from './dialog-parameters.manager';

describe('DialogParametersManager', () => {
  let hvacFacade: HvacStandardsFacade;

  const translocoServiceStub: TranslocoService = <any>{
    translate() {},
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };
  let isDialogVisible$ = new BehaviorSubject(false);
  let isSpinnerVisible$ = new BehaviorSubject(true);
  let dialogParametersManager : DialogParametersManager;

  beforeEach(waitForAsync(() => {
    hvacFacade = MockService(HvacStandardsFacade);
    spyOnAllFunctions(hvacFacade);
    hvacFacade.selectedShopId$ = new Observable<string>();
    hvacFacade.selectedStandardId$ = new Observable<string>();
    hvacFacade.standards$ = new Observable<Standard[]>();
    hvacFacade.metals$ = new Observable<Metal[]>();

    TestBed.configureTestingModule({
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: HvacStandardsFacade, useValue: hvacFacade },
      ],
      imports: [TranslocoTestingModule, TranslocoLocaleModule, SharedUserInterfaceMepCardModule, DxTemplateModule],
      declarations: [DxPopupTestDoubleComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    dialogParametersManager = new DialogParametersManager(hvacFacade, translocoServiceStub, isDialogVisible$, isSpinnerVisible$ );
  }));

  it('should create', () => {
    expect(dialogParametersManager).toBeTruthy();
  });
});
