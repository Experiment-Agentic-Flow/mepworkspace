import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SubaddquoteComponent } from './subaddquote.component';
import { CloseoutFacade } from '@hcworkspace/persist';
import { SubContractorGroup, SubContractor } from '@hcworkspace/data-models/estimate-models'
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('SubaddquoteComponent', () => {
  let component: SubaddquoteComponent;
  let fixture: ComponentFixture<SubaddquoteComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  closeoutFacadeStub = <any> {
    sub$: of(),
    updateSub() {},
    saveSub() {},
    updateQuote() {}
  };

  const translocoServiceStub: TranslocoService = <any>{
    translate() {},
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false
    },
    langChanges$: of()
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ DevextremeTestDoublesModule, TranslocoTestingModule ],
      declarations: [ SubaddquoteComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
        { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubaddquoteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update/save on addSubContractor call', () => {
    class SubContractorGroupListMock implements SubContractorGroup{
      id: string;
      name: string;
      subtotal: number;
      tax: number;
      markup: number;
      overhead: number;
      calculated: boolean;
      subContractors: SubContractor[];
      total: number;
      deleted: boolean;
    }

    component.subContractorGroupModel = new SubContractorGroupListMock();
    component.subContractorGroupModel.subContractors = [];

    spyOn(closeoutFacadeStub, 'saveSub');
    component.addSubContractor();
    expect(closeoutFacadeStub.saveSub).toHaveBeenCalled();

    spyOn(closeoutFacadeStub, 'updateQuote');
    component.addSubContractor();
    expect(closeoutFacadeStub.updateQuote).toHaveBeenCalled();

    expect(closeoutFacadeStub.saveSub).toHaveBeenCalledTimes(1); // on called one time
  });

  it('should translate Add Quote text when SubAddQuote component is created', () => {
    const translocoService = TestBed.get(TranslocoService);
    const spy = spyOn(translocoService, 'translate');

    fixture = TestBed.createComponent(SubaddquoteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(1);
  });
});
