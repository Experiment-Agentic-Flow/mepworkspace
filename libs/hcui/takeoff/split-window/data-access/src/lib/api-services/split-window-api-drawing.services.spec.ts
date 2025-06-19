import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, firstValueFrom } from 'rxjs';
import { SplitWindowDrawingFacade } from '../+state/split-window-drawing.facade';
import { SplitWindowDrawingApiService } from './split-window-drawing-api.services';

describe('SplitWindowDrawingApiService', () => {
  let service: SplitWindowDrawingApiService;
  let splitWindowDrawingFacade: SplitWindowDrawingFacade;

  beforeEach(() => {
    const mockFacade = {
      isWindowDrawingDetached$: new BehaviorSubject<boolean>(false),
    };

    TestBed.configureTestingModule({
      providers: [
        SplitWindowDrawingApiService,
        { provide: SplitWindowDrawingFacade, useValue: mockFacade },
      ],
    });

    service = TestBed.inject(SplitWindowDrawingApiService);
    splitWindowDrawingFacade = TestBed.inject(SplitWindowDrawingFacade);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('isPrimaryDrawingDetached$', () => {
    [true, false].forEach((isDetachedValue) => {
      it(`should provide \`${isDetachedValue}\` from the facade observable`, async () => {
        (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(isDetachedValue);

        const result = await firstValueFrom(service.isPrimaryDrawingDetached$);

        expect(result).toBe(isDetachedValue);
      });
    });
  });
});