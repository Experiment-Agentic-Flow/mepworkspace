import { using } from 'jasmine-test-cases';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BreakremoveComponent } from './breakremove.component';
import { BreakdownType, CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';

describe('BreakremoveComponent', () => {
  let component: BreakremoveComponent;
  let fixture: ComponentFixture<BreakremoveComponent>;
  const closeoutFacade = <any>{
    breakdown$: of({ selectedBreakdown: 0 }), // Defaults to System
    onshowDefineBreakdownDDL: of(),
    BreakdownDefineDDLShow: function () {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [BreakremoveComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BreakremoveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  using
    .cases(BreakdownType.Drawing, BreakdownType.WorkBreakdown, BreakdownType.System)
    .it('should translate button text and remove dialog content on init', (breakdownType) => {
      const translocoService: TranslocoService = TestBed.inject(TranslocoService);
      const spy = spyOn(translocoService, 'translate');
      component.selectedBreakdownType = breakdownType;

      component.ngOnInit();
      fixture.detectChanges();

      //buttonText and removeText translations
      expect(spy).toHaveBeenCalledTimes(2);
    });

  it('should translate remove dialog content on changes', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    const spy = spyOn(translocoService, 'translate');
    component.selectedBreakdownType = BreakdownType.Drawing;

    component.ngOnChanges();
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
    const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
    const breakSpy = spyOn(closeoutFacadeStub, 'BreakdownDefineDDLShow');
    const emitSpy = spyOn(component.removeBreakdownType, 'emit');

    // Act
    component.onRemoveBreakdown();

    // Assert
    expect(breakSpy).toHaveBeenCalledWith(false);
    expect(emitSpy).toHaveBeenCalled();
  });
});
