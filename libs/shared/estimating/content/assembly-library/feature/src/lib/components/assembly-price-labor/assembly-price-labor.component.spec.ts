import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';

import { AssemblyPriceLaborComponent } from './assembly-price-labor.component';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { of } from 'rxjs';

describe('AssemblyPriceLaborComponent', () => {
  let component: AssemblyPriceLaborComponent;
  let fixture: ComponentFixture<AssemblyPriceLaborComponent>;

  beforeEach(async () => {
    const translocoServiceStub: TranslocoService = <any>{
      selectTranslate(key) {
        return of(key);
      },
      translate(key) {
        return key;
      },
      config: {
        availableLangs: ['en-en'],
        defaultLang: 'en-en',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    await TestBed.configureTestingModule({
      imports: [AssemblyPriceLaborComponent],
      providers: [
        { provide: TranslocoService, useFactory: () => MockService(TranslocoService, translocoServiceStub) },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    TestBed.overrideComponent(AssemblyPriceLaborComponent, {
      set: {
        imports: [TranslocoTestingModule],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      },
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
