import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { AutocountReviewHeaderComponent } from '../autocount-review-header/autocount-review-header.component';
import { AutocountReviewPanelComponent } from '../autocount-review-panel/autocount-review-panel.component';
import { AutocountReviewOnDrawingComponent } from './autocount-review-on-drawing.component';

describe('AutocountReviewOnDrawingComponent', () => {
  let component: AutocountReviewOnDrawingComponent;
  let fixture: ComponentFixture<AutocountReviewOnDrawingComponent>;
  let autocountFacade: AutocountFacade;

  beforeEach(async () => {
    jest.resetAllMocks();

    autocountFacade = MockService(AutocountFacade);
    spyOnAllFunctions(autocountFacade);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        AutocountReviewOnDrawingComponent,
        MockComponent(AutocountReviewHeaderComponent),
        MockComponent(AutocountReviewPanelComponent),
      ],
      providers: [
        { provide: AutocountFacade, useValue: autocountFacade },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(AutocountReviewOnDrawingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create the component', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('onClose', () => {
    it('should call closeContext on the facade', () => {
      createComponent();

      component.onClose();

      expect(autocountFacade.closeContext).toHaveBeenCalled();
    });
  });

  describe('onReviewInGrid', () => {
    it('should call reviewInGrid on the facade', () => {
      createComponent();

      component.onReviewInGrid();

      expect(autocountFacade.reviewInGrid).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should call closeContext on the facade', () => {
      createComponent();

      component.ngOnDestroy();

      expect(autocountFacade.closeContext).toHaveBeenCalled();
    });
  });
});
