import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableTypeUi } from './cable-type.ui';
import { CableFacade, CableTypeOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';

describe('CableTypeUi', () => {
  let component: CableTypeUi;
  let fixture: ComponentFixture<CableTypeUi>;
  let cableTypeOpts: CableTypeOptions = {
    id: {
      availableOptions: []
    }
  }
  let cableFacade: Partial<CableFacade> = {
    cableTypeId$: of(123),
    fetchedCableTypeOptions$: of(cableTypeOpts)
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableTypeUi,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })],
      providers: [{ provide: CableFacade, useValue: cableFacade }]
    }).compileComponents();

    fixture = TestBed.createComponent(CableTypeUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
