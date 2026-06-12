import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { featureScopeFactory, featureScopeName, featureTranslationImporter } from '../../../../transloco.scope';
import { DrawingsPageCardTitleComponent } from './drawings-page-card.title.component';

describe('DrawingsPageCardTitleComponent', () => {
  let component: DrawingsPageCardTitleComponent;
  let fixture: ComponentFixture<DrawingsPageCardTitleComponent>;
  let drawingsFacade: DrawingsFacade;

  beforeEach(async () => {
    jest.resetAllMocks();
    drawingsFacade = MockService(DrawingsFacade, {
      allActiveDrawings: signal([] as Drawing[]),
      currentActiveAndInactiveDrawings: signal([] as Drawing[]),
      editDrawingNameAndNumber: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [
        DrawingsPageCardTitleComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: DrawingsFacade, useValue: drawingsFacade }, provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent(drawingId = 'drawing-1') {
    fixture = TestBed.createComponent(DrawingsPageCardTitleComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('drawingId', drawingId);
    fixture.detectChanges();
    return component;
  }

  function setDrawings(drawings: Drawing[]) {
    drawingsFacade.allActiveDrawings = signal(drawings);
    drawingsFacade.currentActiveAndInactiveDrawings = signal(drawings);
  }

  function getNumberInput() {
    return fixture.nativeElement.querySelector('[data-test-id="drawing-number-input"]') as HTMLInputElement;
  }

  function getNameInput() {
    return fixture.nativeElement.querySelector('[data-test-id="drawing-name-input"]') as HTMLInputElement;
  }

  function getTitleInputs() {
    return fixture.nativeElement.querySelector('.title-inputs') as HTMLElement;
  }

  function getValidationMessage() {
    return fixture.nativeElement.querySelector('.validation-message') as HTMLElement;
  }

  function typeInto(input: HTMLInputElement, value: string) {
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  it('should render the current drawing title when the drawing exists', () => {
    // Arrange
    setDrawings([{ id: 'drawing-1', name: 'Drawing A', numberText: 'A1' } as Drawing]);

    // Act
    createComponent();

    // Assert
    expect(getNumberInput().value).toBe('A1');
    expect(getNumberInput().placeholder).toBe('#');
    expect(getNameInput().value).toBe('Drawing A');
  });

  it('should stack the inputs when the current drawing number is longer than 7 characters', () => {
    // Arrange
    setDrawings([{ id: 'drawing-1', name: 'Drawing A', numberText: '12345678' } as Drawing]);

    // Act
    createComponent();

    // Assert
    expect(getTitleInputs().classList.contains('has-long-number-text')).toBe(true);
  });

  it('should keep the inputs side by side when the current drawing number is 7 characters or fewer', () => {
    // Arrange
    setDrawings([{ id: 'drawing-1', name: 'Drawing A', numberText: '1234567' } as Drawing]);

    // Act
    createComponent();

    // Assert
    expect(getTitleInputs().classList.contains('has-long-number-text')).toBe(false);
  });

  it('should expose the drawings transloco scope helpers', async () => {
    // Arrange
    const scope = featureScopeFactory();

    // Act
    const translations = await featureTranslationImporter('en-US', 'i18n');

    // Assert
    expect(scope.scope).toBe(featureScopeName);
    expect(scope.loader['en-US']).toEqual(expect.any(Function));
    expect(translations).toEqual(expect.any(Object));
    expect(translations['newDrawingList']).toEqual(expect.any(Object));
  });

  it('should call editDrawingNameAndNumber with trimmed values when the drawing number changes', () => {
    // Arrange
    setDrawings([{ id: 'drawing-1', name: 'Drawing A', numberText: 'A1' } as Drawing]);
    createComponent();
    const numberInput = getNumberInput();

    // Act
    typeInto(numberInput, '  A2  ');
    numberInput.dispatchEvent(new Event('change'));

    // Assert
    expect(drawingsFacade.editDrawingNameAndNumber).toHaveBeenCalledWith(
      'drawing-1',
      'Drawing A',
      'Drawing A',
      'A2',
      'A1'
    );
  });

  it('should call editDrawingNameAndNumber with trimmed values when the drawing name changes', () => {
    // Arrange
    setDrawings([{ id: 'drawing-1', name: 'Drawing A', numberText: 'A1' } as Drawing]);
    createComponent();
    const nameInput = getNameInput();

    // Act
    typeInto(nameInput, '  Drawing B  ');
    nameInput.dispatchEvent(new Event('change'));

    // Assert
    expect(drawingsFacade.editDrawingNameAndNumber).toHaveBeenCalledWith(
      'drawing-1',
      'Drawing B',
      'Drawing A',
      'A1',
      'A1'
    );
  });

  it('should use an empty old drawing number when the drawing number is missing', () => {
    // Arrange
    setDrawings([{ id: 'drawing-1', name: 'Drawing A' } as Drawing]);
    createComponent();
    const nameInput = getNameInput();

    // Act
    typeInto(nameInput, 'Drawing B');
    nameInput.dispatchEvent(new Event('change'));

    // Assert
    expect(drawingsFacade.editDrawingNameAndNumber).toHaveBeenCalledWith('drawing-1', 'Drawing B', 'Drawing A', '', '');
  });

  it('should show a required validation message when the drawing name is blank', () => {
    // Arrange
    setDrawings([{ id: 'drawing-1', name: 'Drawing A', numberText: 'A1' } as Drawing]);
    createComponent();
    const numberInput = getNumberInput();
    const nameInput = getNameInput();

    // Act
    typeInto(nameInput, '   ');
    fixture.detectChanges();
    nameInput.dispatchEvent(new Event('change'));

    // Assert
    expect(component.validationMessage()).toBe('drawingsFeature.newDrawingList.drawingNameRequired');
    expect(getValidationMessage().textContent.trim()).toContain('drawingsFeature.newDrawingList.drawingNameRequired');
    expect(numberInput.classList.contains('invalid')).toBe(true);
    expect(nameInput.classList.contains('invalid')).toBe(true);
    expect(drawingsFacade.editDrawingNameAndNumber).not.toHaveBeenCalled();
  });

  it('should show a duplicate validation message when another local drawing has the same title', () => {
    // Arrange
    setDrawings([
      { id: 'drawing-1', name: 'Drawing A', numberText: 'A1' } as Drawing,
      { id: 'drawing-2', name: 'Drawing B', numberText: 'B2' } as Drawing,
    ]);
    createComponent();
    const numberInput = getNumberInput();
    const nameInput = getNameInput();

    // Act
    typeInto(numberInput, 'B2');
    typeInto(nameInput, 'Drawing B');
    nameInput.dispatchEvent(new Event('change'));

    // Assert
    expect(component.validationMessage()).toBe('drawingsFeature.newDrawingList.uniqueNameValidation');
    expect(getValidationMessage().textContent.trim()).toContain('drawingsFeature.newDrawingList.uniqueNameValidation');
    expect(numberInput.classList.contains('invalid')).toBe(true);
    expect(nameInput.classList.contains('invalid')).toBe(true);
    expect(drawingsFacade.editDrawingNameAndNumber).not.toHaveBeenCalled();
  });

  it('should not call editDrawingNameAndNumber when the title is unchanged', () => {
    // Arrange
    setDrawings([{ id: 'drawing-1', name: 'Drawing A', numberText: 'A1' } as Drawing]);
    createComponent();
    const nameInput = getNameInput();

    // Act
    nameInput.dispatchEvent(new Event('change'));

    // Assert
    expect(drawingsFacade.editDrawingNameAndNumber).not.toHaveBeenCalled();
    expect(component.validationMessage()).toBeUndefined();
  });

  it('should save without local duplicate validation when comparison drawings are not loaded yet', () => {
    // Arrange
    drawingsFacade.allActiveDrawings = signal([{ id: 'drawing-1', name: 'Drawing A', numberText: 'A1' } as Drawing]);
    drawingsFacade.currentActiveAndInactiveDrawings = signal(undefined as unknown as Drawing[]);
    createComponent();
    const nameInput = getNameInput();

    // Act
    typeInto(nameInput, 'Drawing B');
    nameInput.dispatchEvent(new Event('change'));

    // Assert
    expect(component.validationMessage()).toBeUndefined();
    expect(drawingsFacade.editDrawingNameAndNumber).toHaveBeenCalledWith(
      'drawing-1',
      'Drawing B',
      'Drawing A',
      'A1',
      'A1'
    );
  });
});
