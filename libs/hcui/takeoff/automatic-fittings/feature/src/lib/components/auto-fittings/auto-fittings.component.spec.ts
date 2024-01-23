import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { AutoFittingsComponent } from './auto-fittings.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AccordionComponent } from '@hcworkspace/hcui/shared/ui';
import { By } from '@angular/platform-browser';
import { AutomaticFittingsToggleFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';

describe('AutoFittingsComponent', () => {
  let component: AutoFittingsComponent;
  let fixture: ComponentFixture<AutoFittingsComponent>;

  beforeEach(waitForAsync(() => {
    const toggleFacade = MockService(AutomaticFittingsToggleFacade);
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule, FormsModule, ReactiveFormsModule
      ],
      declarations: [AutoFittingsComponent, MockComponent(MEPGridComponent), MockComponent(AccordionComponent)],
      providers: [
        { provide: AutomaticFittingsToggleFacade, useFactory: () => toggleFacade },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AutoFittingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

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
