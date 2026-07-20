import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { AutocountReviewPanelComponent } from '../autocount-review-panel/autocount-review-panel.component';
import { AutocountReviewOnDrawingComponent } from './autocount-review-on-drawing.component';

describe('AutocountReviewOnDrawingComponent', () => {
  let component!: AutocountReviewOnDrawingComponent;
  let fixture!: ComponentFixture<AutocountReviewOnDrawingComponent>;
  let autocountFacade: AutocountFacade;

  beforeEach(async () => {
    jest.resetAllMocks();

    autocountFacade = MockService(AutocountFacade);
    spyOnAllFunctions(autocountFacade);
    autocountFacade.activeContext = jest.fn().mockReturnValue({ type: AutocountContextType.None } as any);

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
      declarations: [AutocountReviewOnDrawingComponent, MockComponent(AutocountReviewPanelComponent)],
      providers: [{ provide: AutocountFacade, useValue: autocountFacade }, provideZoneChangeDetection()],
    }).compileComponents();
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
    it('should emit reviewInGridClicked with primarySearchId and subSearchId when called', () => {
      // Arrange
      createComponent();
      component.primarySearchId = 'search-123';
      component.subSearchId = 'sub-456';
      jest.spyOn(component.reviewInGridClicked, 'emit');

      // Act
      component.onReviewInGrid();

      // Assert
      expect(component.reviewInGridClicked.emit).toHaveBeenCalledWith({
        searchId: 'search-123',
        subSearchId: 'sub-456',
      });
      expect(autocountFacade.reviewInGrid).toHaveBeenCalled();
    });

    it('should emit reviewInGridClicked with undefined subSearchId when subSearchId is not set', () => {
      // Arrange
      createComponent();
      component.primarySearchId = 'search-123';
      component.subSearchId = undefined;
      jest.spyOn(component.reviewInGridClicked, 'emit');

      // Act
      component.onReviewInGrid();

      // Assert
      expect(component.reviewInGridClicked.emit).toHaveBeenCalledWith({
        searchId: 'search-123',
        subSearchId: undefined,
      });
    });
  });

  describe('ngOnDestroy', () => {
    it('should call closeContext when context is ReviewingOnDrawing', () => {
      autocountFacade.activeContext = jest
        .fn()
        .mockReturnValue({ type: AutocountContextType.ReviewingOnDrawing } as any);
      createComponent();

      component.ngOnDestroy();

      expect(autocountFacade.closeContext).toHaveBeenCalled();
    });

    it('should call closeContext when context is AddingMissedSymbols', () => {
      autocountFacade.activeContext = jest
        .fn()
        .mockReturnValue({ type: AutocountContextType.AddingMissedSymbols } as any);
      createComponent();

      component.ngOnDestroy();

      expect(autocountFacade.closeContext).toHaveBeenCalled();
    });

    it('should not call closeContext when context is something else', () => {
      autocountFacade.activeContext = jest.fn().mockReturnValue({ type: AutocountContextType.ListingResults } as any);
      createComponent();

      component.ngOnDestroy();

      expect(autocountFacade.closeContext).not.toHaveBeenCalled();
    });

    it('should not call closeContext when context is undefined', () => {
      autocountFacade.activeContext = jest.fn().mockReturnValue(undefined);
      createComponent();

      component.ngOnDestroy();

      expect(autocountFacade.closeContext).not.toHaveBeenCalled();
    });
  });
});
