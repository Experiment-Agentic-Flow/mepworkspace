import { ComponentFixture, fakeAsync, TestBed } from '@angular/core/testing';
import { SubheaderComponent } from './subheader.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { PurchaseList } from '@hcworkspace/sxmobile/projects/model';

describe('SubheaderComponent', () => {
  let component: SubheaderComponent;
  let fixture: ComponentFixture<SubheaderComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        RouterTestingModule,
      ],
      declarations: [SubheaderComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(SubheaderComponent);
    component = fixture.componentInstance;
    component.data = {
      name: 'name',
    } as PurchaseList;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate back', () => {
    const navigateSpy = jest.spyOn(router, 'navigate');
    component.navigateBack();
    expect(navigateSpy).toHaveBeenCalledWith(['..']);
  });

  it('should emit true when handleInfoBtnClick is called', () => {
    jest.spyOn(component.infoBtnClick, 'emit');
    component.handleInfoBtnClick();
    expect(component.infoBtnClick.emit).toHaveBeenCalledWith(true);
  });

  describe('Search Input Handlers', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should emit trimmed search value after debounce time', () => {
      jest.spyOn(component.searchValueChanged, 'emit');

      component.searchInputChangeHandler();
      component.searchControl.setValue('  test  ');

      jest.advanceTimersByTime(500);

      expect(component.searchValueChanged.emit).toHaveBeenCalledWith('test');
    });

    it('should show cancel button when search input is not empty', () => {
      component.searchInputChangeHandler();
      component.searchControl.setValue('hello');

      jest.advanceTimersByTime(500);

      expect(component.showCancelBtn).toBe(true);
    });

    it('should clear search input, blur and refocus when clearSearch is called', fakeAsync(() => {
      component.searchInput = {
        nativeElement: {
          blur: jest.fn(),
          focus: jest.fn(),
        },
      };

      component.searchControl.setValue('hello');
      component.clearSearch();

      expect(component.searchControl.value).toBe('');
      expect(component.searchInput.nativeElement.blur).toHaveBeenCalled();

      jest.runAllTimers();

      expect(component.searchInput.nativeElement.focus).toHaveBeenCalled();
    }));

    it('should hide cancel button and clear input on cancel click', () => {
      jest.spyOn(component.searchValueChanged, 'emit');

      component.showCancelBtn = true;
      component.searchControl.setValue('hello');

      component.onCancelClick();

      expect(component.showCancelBtn).toBe(false);
      expect(component.searchControl.value).toBe('');

      expect(component.searchValueChanged.emit).toHaveBeenCalledWith('');
    });
  });
});
