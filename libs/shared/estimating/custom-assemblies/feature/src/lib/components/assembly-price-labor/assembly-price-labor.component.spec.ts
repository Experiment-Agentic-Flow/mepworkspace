import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';

import { AssemblyPriceLaborComponent } from './assembly-price-labor.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { of } from 'rxjs';

describe('AssemblyPriceLaborComponent', () => {
  let component: AssemblyPriceLaborComponent;
  let fixture: ComponentFixture<AssemblyPriceLaborComponent>;

  beforeEach(async () => {

    const translocoServiceStub: TranslocoService = {
      selectTranslate(key) {
        return of(key);
      },
      translate(key) {
        return 'en.'+key;
      },
      config: {
        availableLangs: ['en-en'],
        defaultLang: 'en-en',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    } as TranslocoService;

    await TestBed.configureTestingModule({
      imports: [AssemblyPriceLaborComponent, TranslocoTestingModule],
      providers: [
        { provide: TranslocoService, useFactory: () => MockService(TranslocoService, translocoServiceStub) },
      ],
    }).compileComponents();

    TestBed.overrideComponent(AssemblyPriceLaborComponent, {
      set: {
        imports: [TranslocoTestingModule],
        schemas: [CUSTOM_ELEMENTS_SCHEMA]
      }
    });
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AssemblyPriceLaborComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
