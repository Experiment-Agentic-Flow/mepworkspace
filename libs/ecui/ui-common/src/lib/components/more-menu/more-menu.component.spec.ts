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

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        MoreMenuComponent,
        RouterTestingModule, FormsModule, HttpClientModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MoreMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('iconClass', () => {
    it('should get icon class', () => {
      component.disabled = true;
      const iconClass = component.iconClass;
      expect(iconClass).toBe('more-icon-disabled');
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
