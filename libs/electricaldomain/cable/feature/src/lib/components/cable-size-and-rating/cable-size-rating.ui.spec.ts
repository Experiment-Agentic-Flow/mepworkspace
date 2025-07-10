import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableSizeRatingUi } from '../cable-size-and-rating/cable-size-rating.ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CableFacade, CableSize, CableSizeOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { signal } from '@angular/core';

describe('CableSizeRatingUi', () => {
  let component: CableSizeRatingUi;
  let fixture: ComponentFixture<CableSizeRatingUi>;
  let size: CableSize = {
    id: 20,
    isAuto: false
  }

  let sizeOpts: CableSizeOptions = {
    id: {
      availableOptions: [{
        available: true,
        rating: 20,
        size: 200,
        value: 20
      }]
    },
    isAuto: {
      available: true,
      notAvailableReason: ''
    }
  }
  let cableFacade: Partial<CableFacade> = {
    size$: of(size),
    fetchedSizeOptions$: of(sizeOpts),
    inputEnabledSignal: signal(true),
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableSizeRatingUi, TranslocoTestingModule.forRoot({
        langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
      })],
      providers: [{ provide: CableFacade, useValue: cableFacade }]
    }).compileComponents();

    fixture = TestBed.createComponent(CableSizeRatingUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
