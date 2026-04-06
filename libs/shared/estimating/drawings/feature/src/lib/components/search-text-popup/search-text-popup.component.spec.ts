import { ApplicationRef, Component, Input, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { MockService } from 'ng-mocks';

@Component({ selector: 'svg-icon', template: '', standalone: true })
class SvgIconStubComponent {
  @Input() src = '';
}
import { SearchTextPopupComponent } from './search-text-popup.component';

describe('SearchTextPopupComponent', () => {
  let fixture: ComponentFixture<SearchTextPopupComponent>;
  let component: SearchTextPopupComponent;
  const isSearchTextVisibleSignal = signal(false);

  const sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
    isSearchTextVisible: isSearchTextVisibleSignal,
    toggleSearchText: jest.fn(),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              sharedGraphicalTakeoffFeature: {
                canvas: {
                  close: 'Close',
                  nextResult: 'Next result',
                  previousResult: 'Previous result',
                  searchAllDrawings: 'Search all drawings',
                  searchText: 'Text search',
                },
              },
            },
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi }],
    })
      .overrideComponent(SearchTextPopupComponent, {
        remove: { imports: [AngularSvgIconModule] },
        add: { imports: [SvgIconStubComponent] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(SearchTextPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
    isSearchTextVisibleSignal.set(false);
  });

  function showPopup(): void {
    isSearchTextVisibleSignal.set(true);
    fixture.detectChanges();
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not render the popup when hidden', () => {
    const popupElement = fixture.nativeElement.querySelector('.search-text-popup-dropdown');

    expect(popupElement).toBeNull();
  });

  it('should render the search input when the popup is visible', () => {
    showPopup();

    const inputElement = fixture.nativeElement.querySelector('.search-text-input');

    expect(inputElement).toBeTruthy();
    expect(inputElement.getAttribute('autofocus')).not.toBeNull();
  });

  it('should update the search text when the input changes', () => {
    showPopup();
    const inputElement = fixture.nativeElement.querySelector('.search-text-input') as HTMLInputElement;

    inputElement.value = 'panel';
    inputElement.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.searchText()).toBe('panel');
  });

  it('should show the clear button when the search text has a value', () => {
    showPopup();
    component.searchText.set('panel');
    fixture.detectChanges();

    const clearButton = fixture.nativeElement.querySelector('#btnClear');

    expect(clearButton).toBeTruthy();
  });

  it('should clear the search text and focus the input when the clear button is clicked', () => {
    showPopup();
    TestBed.inject(ApplicationRef).tick(); // flush afterNextRender from showPopup
    component.searchText.set('panel');
    fixture.detectChanges();

    const inputElement = fixture.nativeElement.querySelector('.search-text-input') as HTMLInputElement;
    const focusSpy = jest.spyOn(inputElement, 'focus');
    const clearButton = fixture.nativeElement.querySelector('#btnClear') as HTMLButtonElement;

    clearButton.click();
    fixture.detectChanges();

    expect(component.searchText()).toBe('');
    expect(focusSpy).toHaveBeenCalledTimes(1);
    expect(fixture.nativeElement.querySelector('#btnClear')).toBeNull();
  });

  it('should render the navigation and search all drawings buttons as disabled', () => {
    showPopup();

    const buttonElements = fixture.nativeElement.querySelectorAll('.search-text-nav-btn');

    expect(buttonElements).toHaveLength(3);
    expect(buttonElements[0].disabled).toBe(true);
    expect(buttonElements[1].disabled).toBe(true);
    expect(buttonElements[2].disabled).toBe(true);
    expect(buttonElements[0].getAttribute('title')).toBe('Previous result');
    expect(buttonElements[1].getAttribute('title')).toBe('Next result');
    expect(buttonElements[2].getAttribute('title')).toBe('Search all drawings');
    expect(buttonElements[0].getAttribute('aria-label')).toBe('Previous result');
    expect(buttonElements[1].getAttribute('aria-label')).toBe('Next result');
    expect(buttonElements[2].getAttribute('aria-label')).toBe('Search all drawings');
  });

  it('should render two vertical dividers when the popup is visible', () => {
    showPopup();

    const dividerElements = fixture.nativeElement.querySelectorAll('.search-text-divider');

    expect(dividerElements).toHaveLength(2);
  });

  it('should close search text container when visible', () => {
    isSearchTextVisibleSignal.set(true);

    component.closeSearchTextContainer();

    expect(sharedGraphicalTakeoffApi.toggleSearchText).toHaveBeenCalledTimes(1);
  });

  it('should not close search text container when hidden', () => {
    isSearchTextVisibleSignal.set(false);

    component.closeSearchTextContainer();

    expect(sharedGraphicalTakeoffApi.toggleSearchText).not.toHaveBeenCalled();
  });

  it('should focus the input only when the input is available', () => {
    expect(() => component.focusInput()).not.toThrow();

    showPopup();
    const inputElement = fixture.nativeElement.querySelector('.search-text-input') as HTMLInputElement;
    const focusSpy = jest.spyOn(inputElement, 'focus');

    component.focusInput();

    expect(focusSpy).toHaveBeenCalledTimes(1);
  });

  it('should automatically focus the input via effect when the popup becomes visible', () => {
    const focusInputSpy = jest.spyOn(component, 'focusInput');

    showPopup();
    TestBed.inject(ApplicationRef).tick(); // flush afterNextRender

    expect(focusInputSpy).toHaveBeenCalled();
  });

  it('should render the search-all-drawings svg-icon element inside the button', () => {
    showPopup();

    const svgIconElement = fixture.nativeElement.querySelector('.search-all-drawings-btn svg-icon');

    expect(svgIconElement).toBeTruthy();
  });

  it('should render the close button with translated accessibility text', () => {
    showPopup();

    const closeButton = fixture.nativeElement.querySelector('#closeSearchTextContainerBtn');

    expect(closeButton).toBeTruthy();
    expect(closeButton.getAttribute('title')).toBe('Close');
    expect(closeButton.getAttribute('aria-label')).toBe('Close');
  });
});
