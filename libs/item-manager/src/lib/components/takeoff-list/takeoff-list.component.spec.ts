import { async, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { TakeoffListComponent } from './takeoff-list.component';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';

fdescribe('TakeoffListComponent', () => {

  const itemManagerFacadeStub = <any>{
    childFolders$: of([]),
    currentFolderInfo$: of(),
    loadFolder() { },
    saveFolder() { },
    editFolder() { },
    setSelectedArea() { },
  };

  const translocoServiceStub: TranslocoService = <any>{
    translateObject() { return {}; },
    getActiveLang() { return "" },
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false
    },
    langChanges$: of()
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TakeoffListComponent],
      providers: [
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      ],
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule]
    })
      .compileComponents();
  }));

  beforeEach(() => {
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffListComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });
});
