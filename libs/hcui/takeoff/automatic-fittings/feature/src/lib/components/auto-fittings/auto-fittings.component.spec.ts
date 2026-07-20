import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AccordionComponent } from '@hcworkspace/hcui/shared/ui';
import { AutomaticFittingsToggleFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AutoFittingsComponent } from './auto-fittings.component';

describe('AutoFittingsComponent', () => {
  let component: AutoFittingsComponent;
  let fixture: ComponentFixture<AutoFittingsComponent>;

  beforeEach(async () => {
    const toggleFacade = MockService(AutomaticFittingsToggleFacade);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        FormsModule,
        ReactiveFormsModule,
      ],
      declarations: [AutoFittingsComponent, MockComponent(MEPGridComponent), MockComponent(AccordionComponent)],
      providers: [
        { provide: AutomaticFittingsToggleFacade, useFactory: () => toggleFacade },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AutoFittingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  [true, false].forEach((value) => {
    it('should set isFittingGenerationEnabled$ with the value from autoFittingsToggleFacade', () => {
      const toggleFacade = TestBed.inject(AutomaticFittingsToggleFacade);
      toggleFacade.isFittingGenerationEnabled$ = of(value);

      fixture = TestBed.createComponent(AutoFittingsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const emits = [];
      component.isFittingGenerationEnabled$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(value);
    });
  });

  it('should contains mep-accordion component', () => {
    let autoFittingsSection = fixture.debugElement.query(By.directive(AccordionComponent));
    expect(autoFittingsSection).not.toBeNull();
  });
});
