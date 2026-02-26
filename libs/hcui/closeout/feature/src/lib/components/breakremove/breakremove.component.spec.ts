import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { BreakremoveComponent } from './breakremove.component';
import { BreakdownType, CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { MockService } from 'ng-mocks';

describe('BreakremoveComponent', () => {
  let component: BreakremoveComponent;
  let fixture: ComponentFixture<BreakremoveComponent>;
  let closeoutFacade: CloseoutFacade;

  beforeEach(() => {
    (closeoutFacade = MockService(CloseoutFacade)),
      {
        breakdown$: of({ selectedBreakdown: 0 }), // Defaults to System
        onshowDefineBreakdownDDL: of(),
        BreakdownDefineDDLShow: function () {},
      };
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [BreakremoveComponent],
      providers: [{ provide: CloseoutFacade, useValue: closeoutFacade },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BreakremoveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  [BreakdownType.Drawing, BreakdownType.WorkBreakdown, BreakdownType.System].forEach((testCase) => {
    it('should translate button text and remove dialog content on init', () => {
      const translocoService: TranslocoService = TestBed.inject(TranslocoService);
      const spy = jest.spyOn(translocoService, 'translate');
      component.selectedBreakdownType = testCase;

      component.ngOnInit();
      fixture.detectChanges();

      //buttonText and removeText translations
      expect(spy).toHaveBeenCalledTimes(2);
    });
  });

  it('should translate remove dialog content on changes', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    const spy = jest.spyOn(translocoService, 'translate');
    component.selectedBreakdownType = BreakdownType.Drawing;

    component.ngOnChanges();
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('onCancel() should emit', () => {
    const emitSpy = jest.spyOn(component.cancelRemove, 'emit');
    component.onCancel(null);
    expect(emitSpy).toHaveBeenCalled();
  });

  it('onRemoveBreakdown() should call BreakdownDefineDDLShow() and emit', () => {
    // Arrange
    const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
    const breakSpy = jest.spyOn(closeoutFacadeStub, 'BreakdownDefineDDLShow');
    const emitSpy = jest.spyOn(component.removeBreakdownType, 'emit');

    // Act
    component.onRemoveBreakdown();

    // Assert
    expect(breakSpy).toHaveBeenCalledWith(false);
    expect(emitSpy).toHaveBeenCalled();
  });

  it('should show the remove dialog content and buttons on removing the Work Breakdown', () => {
    const fixture = TestBed.createComponent(BreakremoveComponent);
    component = fixture.componentInstance;
    component.selectedBreakdownType = BreakdownType.WorkBreakdown;

    const content =
      'Removing your Work Breakdown will clear out any factoring changes you have made with that breakdown.';

    const translation = TestBed.inject(TranslocoService);
    const translationSpy = jest.spyOn(translation, 'translate');
    translationSpy.mockReturnValue(content);

    fixture.detectChanges();

    const dialogContent = fixture.debugElement.query(By.css('.breakremove-content')).nativeElement;
    const cancelButton = fixture.debugElement.query(By.css('#btnCancel')).nativeElement;
    const removeButton = fixture.debugElement.query(By.css('#btnRemoveBreakdown')).nativeElement;
    const expectedContent = ` ${content} `;

    expect(dialogContent.textContent).toEqual(expectedContent);
    expect(cancelButton).toBeDefined();
    expect(removeButton).toBeDefined();
  });
});
