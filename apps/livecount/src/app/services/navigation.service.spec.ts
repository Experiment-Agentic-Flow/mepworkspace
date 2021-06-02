import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { NavigationService } from './navigation.service';

describe('NavigationService', () => {
  describe('Main Vertical Menu', () => {

    it('should NEVER display when an estimate is not selected', () => {
      const setupTranslationsMenu = <any>{ };
      const subject = new NavigationService(
        <any>{ selectedEstimate$: of(), estimateSetupUrlForEstimate$: of(undefined) },
        <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } },
        <any>{ allDrawings$: of([]) },
      );

      const emissions = [];
      subject.menuItems$.subscribe(v => emissions.push(v));
      expect(emissions).toEqual([]);
    });

    describe('Takeoff', () => {
      it('should navigate to /ticksheet when there are no digital drawings.', () => {
        const setupTranslationsMenu = <any>{ takeoff: 'Takeoff' };
        const subject = new NavigationService(
          <any>{ selectedEstimate$: of({ physicalDrawings: [] }), estimateSetupUrlForEstimate$: of(undefined) },
          <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } },
          <any>{ allDrawings$: of([]) }
        );
        const emissions = [];
        subject.menuItems$.subscribe(v => emissions.push(v));

        const staticItems = emissions[0].filter(emission => emission.text === setupTranslationsMenu.takeoff);
        expect(staticItems).toEqual([ ]);
      });

      it('should navigate to /takeoff when there are digital drawings.', () => {
        const setupTranslationsMenu = <any>{ takeoff: 'Takeoff' };
        const subject = new NavigationService(
          <any>{ selectedEstimate$: of({ physicalDrawings: [] }), estimateSetupUrlForEstimate$: of(undefined) },
          <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } },
          <any>{ allDrawings$: of([{ isDigitalDrawing: true }]) }
        );

        const emissions = [];
        subject.menuItems$.subscribe(v => emissions.push(v));

        const staticItems = emissions[0].filter(emission => emission.text === setupTranslationsMenu.takeoff);
        expect(staticItems).toEqual([
          { text: setupTranslationsMenu.takeoff, link: '/takeoff', dataTest: 'takeoff-link' }
        ]);
      });
    });   
  });
});
