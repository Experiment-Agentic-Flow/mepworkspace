import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';

import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MoreMenuComponent } from './more-menu.component';

describe(MoreMenuComponent.name, () => {
  let component: MoreMenuComponent;
  let fixture: ComponentFixture<MoreMenuComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        MoreMenuComponent,
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(MoreMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('initialization', () => {
    it('should set default properties when created', () => {
      expect(component.icon).toBe('more_vert');
      expect(component.isSvgIcon).toBe(false);
      expect(component.buttonClass).toBe('more-button');
      expect(component.toolTipTextForButton).toBe('moreButtonTooltip');
    });
  });

  describe('iconClass', () => {
    it('should return more-icon-disabled when disabled is true', () => {
      component.disabled = true;
      expect(component.iconClass).toBe('more-icon-disabled');
    });

    it('should return more-icon when disabled is false', () => {
      component.disabled = false;
      expect(component.iconClass).toBe('more-icon');
    });

    it('should return mutually exclusive classes based on disabled state', () => {
      component.disabled = false;
      expect(component.iconClass).not.toBe('more-icon-disabled');

      component.disabled = true;
      expect(component.iconClass).not.toBe('more-icon');
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
