import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { NavigationService } from './navigation.service';
import { of } from 'rxjs';

describe('Navigation service', () => {
  describe('Main Vertical Menu', () => {
    it('should NEVER display when an estimate is not selected', () => {
      const setupTranslationsMenu = <any>{ systems: 'Systems' };
      const subject = new NavigationService(
        <any>{ selectedEstimate$: of() },
        <any>{
          selectTranslateObject() {
            return of(setupTranslationsMenu);
          },
        }
      );

      const emissions = [];
      subject.menuItems$.subscribe((v) => emissions.push(v));
      expect(emissions).toEqual([]);
    });

    it('should ALWAYS display the summary link', () => {
      const setupTranslationsMenu = <any>{ summary: 'Summary' };
      const subject = new NavigationService(
        <any>{ selectedEstimate$: of({ physicalDrawings: [] }) },
        <any>{
          selectTranslateObject() {
            return of(setupTranslationsMenu);
          },
        }
      );

      const emissions = [];
      subject.menuItems$.subscribe((v) => emissions.push(v));
      const summaryLink = emissions[0].find((link) => link.text === 'Summary');
      expect(summaryLink).toEqual({ text: 'Summary', link: '/summary', dataTest: 'summary-link' });
    });

    it('should ALWAYS display the closeout link', () => {
      const setupTranslationsMenu = <any>{ closeout: 'Closeout' };
      const subject = new NavigationService(
        <any>{ selectedEstimate$: of({ physicalDrawings: [] }) },
        <any>{
          selectTranslateObject() {
            return of(setupTranslationsMenu);
          },
        }
      );

      const emissions = [];
      subject.menuItems$.subscribe((v) => emissions.push(v));
      const closeoutLink = emissions[0].find((link) => link.text === 'Closeout');
      expect(closeoutLink).toEqual({ text: 'Closeout', link: '/closeout', dataTest: 'closeout-link' });
    });

    describe('Drawings', () => {
      it('should NOT display the drawings link in the main menu if there are physical drawings present on the estimate', () => {
        const setupTranslationsMenu = <any>{ drawings: 'Drawings' };
        const subject = new NavigationService(
          <any>{
            selectedEstimate$: of({ physicalDrawings: ['physicalDrawing1'] }),
          },
          <any>{
            selectTranslateObject() {
              return of(setupTranslationsMenu);
            },
          }
        );

        const emissions = [];
        subject.menuItems$.subscribe((v) => emissions.push(v));

        const staticItems = emissions[0].filter((emission) => emission.text === setupTranslationsMenu.drawings);
        expect(staticItems).toEqual([]);
      });

      it('should display the drawings link in the main menu if there are no physical drawings on the estimate', () => {
        const setupTranslationsMenu = <any>{ drawings: 'Drawings' };
        const subject = new NavigationService(
          <any>{ selectedEstimate$: of({ physicalDrawings: [] }) },
          <any>{
            selectTranslateObject() {
              return of(setupTranslationsMenu);
            },
          }
        );

        const emissions = [];
        subject.menuItems$.subscribe((v) => {
          emissions.push(v);
        });
        const drawingLink = emissions[0].find((link) => link.dataTest === 'drawings-link');
        expect(drawingLink).toEqual({ text: 'Drawings', link: '/drawings', dataTest: 'drawings-link' });
      });

      it('should display the drawings link in the main menu if the selected estimate is version 2', () => {
        const setupTranslationsMenu = <any>{ drawings: 'Drawings' };
        const subject = new NavigationService(
          <any>{
            selectedEstimate$: of({ physicalDrawings: [], version: 2 }),
          },
          <any>{
            selectTranslateObject() {
              return of(setupTranslationsMenu);
            },
          }
        );

        const emissions = [];
        subject.menuItems$.subscribe((v) => {
          emissions.push(v);
        });
        const drawingLink = emissions[0].find((link) => link.dataTest === 'drawings-link');
        expect(drawingLink).toEqual({ text: 'Drawings', link: '/drawings', dataTest: 'drawings-link' });
      });

      [<PhysicalDrawing>{ name: 'name', id: '123' }, []].forEach((phDrawings) =>
        it('should include the Drawings link when estimate version is 2 and it has or not physical drawings', () => {
          const setupTranslationsMenu = <any>{ drawings: 'Drawings' };
          const subject = new NavigationService(
            <any>{
              selectedEstimate$: of({ physicalDrawings: phDrawings, version: 2 }),
            },
            <any>{
              selectTranslateObject() {
                return of(setupTranslationsMenu);
              },
            }
          );

          const emissions = [];
          subject.menuItems$.subscribe((v) => emissions.push(v));

          const drawingLink = emissions[0].find((link) => link.text === setupTranslationsMenu.drawings);
          expect(drawingLink).toEqual({
            text: setupTranslationsMenu.drawings,
            link: '/drawings',
            dataTest: 'drawings-link',
          });
        })
      );

      [1, undefined, null].forEach((estimateVersion) =>
        it('should not include the Drawings link for v1 estimates with physical drawings', () => {
          const setupTranslationsMenu = <any>{ drawings: 'Drawings' };
          const subject = new NavigationService(
            <any>{
              selectedEstimate$: of({
                physicalDrawings: [<PhysicalDrawing>{ name: 'name', id: '123' }],
                version: estimateVersion,
              }),
            },
            <any>{
              selectTranslateObject() {
                return of(setupTranslationsMenu);
              },
            }
          );

          const emissions = [];
          subject.menuItems$.subscribe((v) => emissions.push(v));

          const drawingLink = emissions[0].find((link) => link.text === setupTranslationsMenu.drawings);
          expect(drawingLink).toEqual(undefined);
        })
      );
    });

    describe('Takeoff', () => {
      it('should navigate to /takeoff when there are digital drawings.', () => {
        const setupTranslationsMenu = <any>{ takeoff: 'Takeoff' };
        const subject = new NavigationService(
          <any>{ selectedEstimate$: of({ physicalDrawings: [] }) },
          <any>{
            selectTranslateObject() {
              return of(setupTranslationsMenu);
            },
          }
        );

        const emissions = [];
        subject.menuItems$.subscribe((v) => emissions.push(v));

        const staticItems = emissions[0].filter((emission) => emission.text === setupTranslationsMenu.takeoff);
        expect(staticItems).toEqual([
          { text: setupTranslationsMenu.takeoff, link: '/takeoff', dataTest: 'takeoff-link' },
        ]);
      });
    });
  });
});
