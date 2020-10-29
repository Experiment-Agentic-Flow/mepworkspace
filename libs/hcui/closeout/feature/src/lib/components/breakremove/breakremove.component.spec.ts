import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { BreakremoveComponent } from './breakremove.component';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';

describe('BreakremoveComponent', () => {
  let component: BreakremoveComponent;
  let fixture: ComponentFixture<BreakremoveComponent>;
  const closeoutFacade = <any>{
    breakdown$: of({selectedBreakdown: 0}), // Defaults to System
    onshowDefineBreakdownDDL: of(),
    BreakdownDefineDDLShow: function() {}
  };

  const translocoServiceStub: TranslocoService = <any>{
    translate() {},
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false
    },
    getActiveLang() {},
    langChanges$: of()
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ TranslocoTestingModule ],
      declarations: [ BreakremoveComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: TranslocoService, useFactory: () => translocoServiceStub }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BreakremoveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should translate button text on init', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);

    const spy = spyOn(translocoService, 'translate');

    component.ngOnInit();
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('onCancel() should emit', () => {
    const emitSpy = spyOn(component.cancelRemove, 'emit');
    component.onCancel(null);
    expect(emitSpy).toHaveBeenCalled();
  });

  it('onRemoveBreakdown() should call BreakdownDefineDDLShow() and emit', () => {
    // Arrange
    component.showSystem = false;
    const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
    const breakSpy = spyOn(closeoutFacadeStub, 'BreakdownDefineDDLShow');
    const emitSpy = spyOn(component.removeBreakdownType, 'emit');

    // Act
    component.onRemoveBreakdown(null);

    // Assert
    expect(breakSpy).toHaveBeenCalledWith(false);
    expect(emitSpy).toHaveBeenCalled();
  });
});
