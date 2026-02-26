import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { SubheaderComponent } from './subheader.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { CUSTOM_ELEMENTS_SCHEMA, SimpleChange, SimpleChanges, provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { PurchaseList } from '@hcworkspace/sxmobile/projects/model';
import { FormControl } from '@angular/forms';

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
      providers: [
        provideZoneChangeDetection()
      ]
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

  describe('infoName', () => {
    it('should get infoName from data when data is defined', () => {
      component.data = { name: 'Test Name' } as PurchaseList;
      component.nameProperty = 'name';
      const res = component.infoName;
      expect(res).toBe('Test Name');
    });

    it('should get infoName from subheaderTitle when data is undefined', () => {
      component.data = undefined;
      component.subheaderTitle = 'Page Subtitle';
      const res = component.infoName;
      expect(res).toBe('Page Subtitle');
    });

    it('should return the subheaderTitle when nameProperty does not exist in data', () => {
      component.data = { description: 'Description' } as PurchaseList;
      component.subheaderTitle = 'Page Subtitle';
      const res = component.infoName;
      expect(res).toBe('Page Subtitle');
    });
  });

  describe('ngOnInit', () => {
    it('should patch the value and show cancel button if searchString is provided', () => {
      component.searchString = 'test search';
      component.ngOnInit();

      expect(component.searchControl.value).toBe('test search');
      expect(component.showCancelBtn).toBe(true);
    });

    it('should not patch the value or show cancel button if searchString is not provided', () => {
      component.searchString = null;
      component.ngOnInit();

      expect(component.searchControl.value).toEqual('');
      expect(component.showCancelBtn).toBe(undefined);
    });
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

    describe('search input', () => {
      beforeEach(() => {
        component.searchInput = {
          nativeElement: {
            blur: jest.fn(),
            focus: jest.fn(),
          },
        };

        jest.spyOn(globalThis, 'Date').mockImplementation(() => new Date('2025-02-27T00:00:00Z'));
      });

      afterEach(() => {
        jest.restoreAllMocks();
      });

      it('should clear search input, click, and refocus when clearSearch is called', fakeAsync(() => {
        component.searchControl = new FormControl('hello');
        component.searchInput = {
          nativeElement: {
            click: jest.fn(),
            focus: jest.fn(),
          },
        };

        jest.spyOn(component.searchInput.nativeElement, 'click');
        jest.spyOn(component.searchInput.nativeElement, 'focus');

        component.clearSearch();

        expect(component.searchControl.value).toBe('');

        tick(51);

        expect(component.searchInput.nativeElement.click).toHaveBeenCalled();
        expect(component.searchInput.nativeElement.focus).toHaveBeenCalled();
      }));

      it('should hide cancel button, clear input, and emit event on cancel click', () => {
        jest.spyOn(component.searchValueChanged, 'emit');

        component.showCancelBtn = true;
        component.searchControl = new FormControl('hello');

        component.onCancelClick();

        expect(component.showCancelBtn).toBe(false);
        expect(component.searchControl.value).toBe('');
        expect(component.searchValueChanged.emit).toHaveBeenCalledWith('');
      });

      it('should blur the search input', () => {
        jest.spyOn(component.searchInput.nativeElement, 'blur');
        component.onEnterSearch(new KeyboardEvent('keydown', { key: 'Enter' }));
        expect(component.searchInput.nativeElement.blur).toHaveBeenCalled();
      });

      it('should emit searchValueChanged if input value is not empty', () => {
        jest.spyOn(component.searchValueChanged, 'emit');
        component.searchControl.setValue('test');
        component.onEnterSearch(new KeyboardEvent('keydown', { key: 'Enter' }));
        expect(component.searchValueChanged.emit).toHaveBeenCalledWith('test');
      });

      it('should set showCancelBtn to true if input value is not empty', () => {
        component.searchControl.setValue('test');
        component.onEnterSearch(new KeyboardEvent('keydown', { key: 'Enter' }));
        expect(component.showCancelBtn).toBeTruthy();
      });

      it('should not emit searchValueChanged if input value is empty', () => {
        jest.spyOn(component.searchValueChanged, 'emit');
        component.searchControl.setValue('');
        component.onEnterSearch(new KeyboardEvent('keydown', { key: 'Enter' }));
        expect(component.searchValueChanged.emit).not.toHaveBeenCalled();
      });

      it('should not set showCancelBtn to true if input value is empty', () => {
        component.searchControl.setValue('');
        component.onEnterSearch(new KeyboardEvent('keydown', { key: 'Enter' }));
        expect(component.showCancelBtn).toBeFalsy();
      });
    });
  });

  describe('ngOnChanges', () => {
    it('should reset searchControl and hide cancel button when resetSearchField changes to true', () => {
      component.searchControl.patchValue('test');
      component.showCancelBtn = true;

      const changes: SimpleChanges = {
        resetSearchField: new SimpleChange(false, true, false),
      };

      component.ngOnChanges(changes);

      expect(component.searchControl.value).toBe('');
      expect(component.showCancelBtn).toBe(false);
    });

    it('should not modify searchControl or showCancelBtn if resetSearchField is not changed', () => {
      component.searchControl.patchValue('test');
      component.showCancelBtn = true;

      const changes: SimpleChanges = {};

      component.ngOnChanges(changes);

      expect(component.searchControl.value).toBe('test');
      expect(component.showCancelBtn).toBe(true);
    });
  });
});
