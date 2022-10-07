import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { NavigationService } from './navigation.service';
import { of } from 'rxjs';

describe('Navigation service', () => {
  describe('Main Vertical Menu', () => {
    it('should NEVER display when an estimate is not selected', () => {
      const setupTranslationsMenu = <any>{ systems: 'Systems' };
      const subject = new NavigationService(
        <any>{ selectedEstimate$: of() },
        <any>{ allDrawings$: of([]) },
        <any>{
          selectTranslateObject() {
            return of(setupTranslationsMenu);
          },
        },
        <any>{
          checkHideSystems() {
            return of(false);
          },
        }
      );

      const emissions = [];
      subject.menuItems$.subscribe((v) => emissions.push(v));
      expect(emissions).toEqual([]);
    });

    it('should display the systems link if checkHideSystems() returns false. ', () => {
      const setupTranslationsMenu = <any>{ systems: 'Systems' };
      const subject = new NavigationService(
        <any>{ selectedEstimate$: of({ physicalDrawings: [] }) },
        <any>{ allDrawings$: of([]) },
        <any>{
          selectTranslateObject() {
            return of(setupTranslationsMenu);
          },
        },
        <any>{
          checkHideSystems() {
            return of(false);
          },
        }
      );

      const emissions = [];
      subject.menuItems$.subscribe((v) => emissions.push(v));
      const systemLink = emissions[0].find((link) => link.text === 'Systems');
      expect(systemLink).toEqual({ text: 'Systems', link: '/systems', dataTest: 'systems-link' });
    });

    it('should not display the systems link if checkHideSystems() returns true. ', () => {
      const SYSTEMS_TEXT = 'Systems';
      const setupTranslationsMenu = <any>{ systems: SYSTEMS_TEXT };
      const subject = new NavigationService(
        <any>{ selectedEstimate$: of({ physicalDrawings: [] }) },
        <any>{ allDrawings$: of([]) },
        <any>{
          selectTranslateObject() {
            return of(setupTranslationsMenu);
          },
        },
        <any>{
          checkHideSystems() {
            return of(true);
          },
        }
      );

      const emissions = [];
      subject.menuItems$.subscribe((v) => emissions.push(v));
      const systemLink = emissions[0].find((link) => link.text === SYSTEMS_TEXT);
      expect(systemLink).toBeUndefined();
    });

    it('should ALWAYS display the summary link', () => {
      const setupTranslationsMenu = <any>{ summary: 'Summary' };
      const subject = new NavigationService(
        <any>{ selectedEstimate$: of({ physicalDrawings: [] }) },
        <any>{ allDrawings$: of([]) },
        <any>{
          selectTranslateObject() {
            return of(setupTranslationsMenu);
          },
        },
        <any>{
          checkHideSystems() {
            return of(false);
          },
        }
      );

      const emissions = [];
      subject.menuItems$.subscribe((v) => emissions.push(v));
      const systemLink = emissions[0].find((link) => link.text === 'Summary');
      expect(systemLink).toEqual({ text: 'Summary', link: '/summary', dataTest: 'summary-link' });
    });

    it('should ALWAYS display the closeout link', () => {
      const setupTranslationsMenu = <any>{ closeout: 'Closeout' };
      const subject = new NavigationService(
        <any>{ selectedEstimate$: of({ physicalDrawings: [] }) },
        <any>{ allDrawings$: of([]) },
        <any>{
          selectTranslateObject() {
            return of(setupTranslationsMenu);
          },
        },
        <any>{
          checkHideSystems() {
            return of(false);
          },
        }
      );

      const emissions = [];
      subject.menuItems$.subscribe((v) => emissions.push(v));
      const systemLink = emissions[0].find((link) => link.text === 'Closeout');
      expect(systemLink).toEqual({ text: 'Closeout', link: '/closeout', dataTest: 'closeout-link' });
    });

    describe('Drawings', () => {
      it('should NOT display the drawings link in the main menu if there are physical drawings present on the estimate', () => {
        const setupTranslationsMenu = <any>{ drawings: 'Drawings' };
        const subject = new NavigationService(
          <any>{
            selectedEstimate$: of({ physicalDrawings: ['physicalDrawing1'] }),
          },
          <any>{ allDrawings$: of([]) },
          <any>{
            selectTranslateObject() {
              return of(setupTranslationsMenu);
            },
          },
          <any>{
            checkHideSystems() {
              return of(false);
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
          <any>{ allDrawings$: of([]) },
          <any>{
            selectTranslateObject() {
              return of(setupTranslationsMenu);
            },
          },
          <any>{
            checkHideSystems() {
              return of(false);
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
          <any>{ allDrawings$: of([]) },
          <any>{
            selectTranslateObject() {
              return of(setupTranslationsMenu);
            },
          },
          <any>{
            checkHideSystems() {
              return of(false);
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
            <any>{ allDrawings$: of([]) },
            <any>{
              selectTranslateObject() {
                return of(setupTranslationsMenu);
              },
            },
            <any>{
              checkHideSystems() {
                return of(false);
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
            <any>{ allDrawings$: of([]) },
            <any>{
              selectTranslateObject() {
                return of(setupTranslationsMenu);
              },
            },
            <any>{
              checkHideSystems() {
                return of(true);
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
      it('should navigate to /ticksheet when there are no digital drawings.', () => {
        const setupTranslationsMenu = <any>{ takeoff: 'Takeoff' };
        const subject = new NavigationService(
          <any>{ selectedEstimate$: of({ physicalDrawings: [] }) },
          <any>{ allDrawings$: of([]) },
          <any>{
            selectTranslateObject() {
              return of(setupTranslationsMenu);
            },
          },
          <any>{
            checkHideSystems() {
              return of(false);
            },
          }
        );
        const emissions = [];
        subject.menuItems$.subscribe((v) => emissions.push(v));

        const staticItems = emissions[0].filter((emission) => emission.text === setupTranslationsMenu.takeoff);
        expect(staticItems).toEqual([
          { text: setupTranslationsMenu.takeoff, link: '/ticksheet', dataTest: 'takeoff-link' },
        ]);
      });

      it('should navigate to /takeoff when there are digital drawings.', () => {
        const setupTranslationsMenu = <any>{ takeoff: 'Takeoff' };
        const subject = new NavigationService(
          <any>{ selectedEstimate$: of({ physicalDrawings: [] }) },
          <any>{ allDrawings$: of([{ isDigitalDrawing: true }]) },
          <any>{
            selectTranslateObject() {
              return of(setupTranslationsMenu);
            },
          },
          <any>{
            checkHideSystems() {
              return of(false);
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

      it('should navigate to /ticksheet when there are physical drawings.', () => {
        const setupTranslationsMenu = <any>{ takeoff: 'Takeoff' };
        const subject = new NavigationService(
          <any>{
            selectedEstimate$: of({ physicalDrawings: ['physicalDrawing1'] }),
          },
          <any>{ allDrawings$: of([]) },
          <any>{
            selectTranslateObject() {
              return of(setupTranslationsMenu);
            },
          },
          <any>{
            checkHideSystems() {
              return of(false);
            },
          }
        );

        const emissions = [];
        subject.menuItems$.subscribe((v) => emissions.push(v));

        const staticItems = emissions[0].filter((emission) => emission.text === setupTranslationsMenu.takeoff);
        expect(staticItems).toEqual([
          { text: setupTranslationsMenu.takeoff, link: '/ticksheet', dataTest: 'takeoff-link' },
        ]);
      });
    });
  });
});
