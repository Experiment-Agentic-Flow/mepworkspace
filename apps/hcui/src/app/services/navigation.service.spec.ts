import { NavigationService } from "./navigation.service";
import { of } from "rxjs";
import { PhysicalDrawing } from "@hcworkspace/data-models/estimate-models";

describe('Navigation service', () => {

  describe('Main Vertical Menu', () => {

    it('should NEVER display when an estimate is not selected', () => {
      const setupTranslationsMenu = <any>{ systems: 'Systems' };
      const subject = new NavigationService(
        <any>{ selectedEstimate$: of(), estimateSetupUrlForEstimate$: of(undefined) },
        <any>{ allDrawings$: of([]) },
        <any>{ featureScheduleItems$: of(false) },
        <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } },
        <any>{ checkHideSystems() { return of(false) } }
      );

      const emissions = [];
      subject.menuItems$.subscribe(v => emissions.push(v));
      expect(emissions).toEqual([]);
    });

    it('should display the systems link if featureScheduleItems$ is false or checkHideSystems() returns false. ', () => {
      const setupTranslationsMenu = <any>{ systems: 'Systems' };
      const subject = new NavigationService(
        <any>{ selectedEstimate$: of({ physicalDrawings: [] }), estimateSetupUrlForEstimate$: of(undefined) },
        <any>{ allDrawings$: of([]) },
        <any>{ featureScheduleItems$: of(false) },
        <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } },
        <any>{ checkHideSystems() { return of(false) } }
      );

      const emissions = [];
      subject.menuItems$.subscribe(v => emissions.push(v));
      const systemLink = emissions[0].find(link => link.text === 'Systems');
      expect(systemLink).toEqual({ text: 'Systems', link: '/systems', dataTest: 'systems-link' });
    });

    it('should not display the systems link if checkHideSystems() returns true. ', () => {
      const SYSTEMS_TEXT = 'Systems';
      const setupTranslationsMenu = <any>{ systems: SYSTEMS_TEXT };
      const subject = new NavigationService(
        <any>{ selectedEstimate$: of({ physicalDrawings: [] }), estimateSetupUrlForEstimate$: of(undefined) },
        <any>{ allDrawings$: of([]) },
        <any>{ featureScheduleItems$: of(false) },
        <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } },
        <any>{ checkHideSystems() { return of(true) } }
      );

      const emissions = [];
      subject.menuItems$.subscribe(v => emissions.push(v));
      const systemLink = emissions[0].find(link => link.text === SYSTEMS_TEXT);
      expect(systemLink).toBeUndefined();
    });

    it('should ALWAYS display the summary link', () => {
      const setupTranslationsMenu = <any>{ summary: 'Summary' };
      const subject = new NavigationService(
        <any>{ selectedEstimate$: of({ physicalDrawings: [] }), estimateSetupUrlForEstimate$: of(undefined) },
        <any>{ allDrawings$: of([]) },
        <any>{ featureScheduleItems$: of(false) },
        <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } },
        <any>{ checkHideSystems() { return of(false) } }
      );

      const emissions = [];
      subject.menuItems$.subscribe(v => emissions.push(v));
      const systemLink = emissions[0].find(link => link.text === 'Summary');
      expect(systemLink).toEqual({ text: 'Summary', link: '/summary', dataTest: 'summary-link' });
    });

    it('should ALWAYS display the closeout link', () => {
      const setupTranslationsMenu = <any>{ closeout: 'Closeout' };
      const subject = new NavigationService(
        <any>{ selectedEstimate$: of({ physicalDrawings: [] }), estimateSetupUrlForEstimate$: of(undefined) },
        <any>{ allDrawings$: of([]) },
        <any>{ featureScheduleItems$: of(false) },
        <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } },
        <any>{ checkHideSystems() { return of(false) } }
      );

      const emissions = [];
      subject.menuItems$.subscribe(v => emissions.push(v));
      const systemLink = emissions[0].find(link => link.text === 'Closeout');
      expect(systemLink).toEqual({ text: 'Closeout', link: '/closeout', dataTest: 'closeout-link' });
    });

    describe('Drawings', () => {
      it('should NOT display the drawings link in the main menu if there are physical drawings present on the estimate', () => {
        const setupTranslationsMenu = <any>{ drawings: 'Drawings' };
        const subject = new NavigationService(
          <any>{
            selectedEstimate$: of({ physicalDrawings: ['physicalDrawing1'] }),
            estimateSetupUrlForEstimate$: of(undefined),
          },
          <any>{ allDrawings$: of([]) },
          <any>{ featureScheduleItems$: of(true) },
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
          <any>{ selectedEstimate$: of({ physicalDrawings: [] }), estimateSetupUrlForEstimate$: of(undefined) },
          <any>{ allDrawings$: of([]) },
          <any>{ featureScheduleItems$: of(false) },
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
            estimateSetupUrlForEstimate$: of(undefined),
          },
          <any>{ allDrawings$: of([]) },
          <any>{ featureScheduleItems$: of(false) },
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
          debugger;
          const subject = new NavigationService(
            <any>{
              selectedEstimate$: of({ physicalDrawings: phDrawings, version: 2 }),
              estimateSetupUrlForEstimate$: of(undefined),
            },
            <any>{ allDrawings$: of([]) },
            <any>{ featureScheduleItems$: of(true) },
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
            <any>{ featureScheduleItems$: of(true) },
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
        })
      );
    });

    describe('Takeoff', () => {
      it('should navigate to /ticksheet when there are no digital drawings.', () => {
        const setupTranslationsMenu = <any>{ takeoff: 'Takeoff' };
        const subject = new NavigationService(
          <any>{ selectedEstimate$: of({ physicalDrawings: [] }), estimateSetupUrlForEstimate$: of(undefined) },
          <any>{ allDrawings$: of([]) },
          <any>{ featureScheduleItems$: of(true) },
          <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } },
          <any>{ checkHideSystems() { return of(false) } }
        );
        const emissions = [];
        subject.menuItems$.subscribe(v => emissions.push(v));

        const staticItems = emissions[0].filter(emission => emission.text === setupTranslationsMenu.takeoff);
        expect(staticItems).toEqual([
          { text: setupTranslationsMenu.takeoff, link: '/ticksheet', dataTest: 'takeoff-link' }
        ]);
      });

      it('should navigate to /takeoff when there are digital drawings.', () => {
        const setupTranslationsMenu = <any>{ takeoff: 'Takeoff' };
        const subject = new NavigationService(
          <any>{ selectedEstimate$: of({ physicalDrawings: [] }), estimateSetupUrlForEstimate$: of(undefined) },
          <any>{ allDrawings$: of([{ isDigitalDrawing: true }]) },
          <any>{ featureScheduleItems$: of(true) },
          <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } },
          <any>{ checkHideSystems() { return of(false) } }
        );

        const emissions = [];
        subject.menuItems$.subscribe(v => emissions.push(v));

        const staticItems = emissions[0].filter(emission => emission.text === setupTranslationsMenu.takeoff);
        expect(staticItems).toEqual([
          { text: setupTranslationsMenu.takeoff, link: '/takeoff', dataTest: 'takeoff-link' }
        ]);
      });

      it('should navigate to /ticksheet when there are physical drawings.', () => {
        const setupTranslationsMenu = <any>{ takeoff: 'Takeoff' };
        const subject = new NavigationService(
          <any>{ selectedEstimate$: of({ physicalDrawings: ["physicalDrawing1"] }), estimateSetupUrlForEstimate$: of(undefined) },
          <any>{ allDrawings$: of([]) },
          <any>{ featureScheduleItems$: of(true) },
          <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } },
          <any>{ checkHideSystems() { return of(false) } }
        );

        const emissions = [];
        subject.menuItems$.subscribe(v => emissions.push(v));

        const staticItems = emissions[0].filter(emission => emission.text === setupTranslationsMenu.takeoff);
        expect(staticItems).toEqual([
          { text: setupTranslationsMenu.takeoff, link: '/ticksheet', dataTest: 'takeoff-link' }
        ]);
      });
    });

    describe('Estimate Setup', () => {
      it('should navigate to the same url passed in from estimateSetupUrlForEstimate$.', () => {
        const setupTranslationsMenu = <any>{ estimateSetup: 'Estimate Setup' };
        const subject = new NavigationService(
          <any>{ selectedEstimate$: of({ physicalDrawings: ["physicalDrawing1"] }), estimateSetupUrlForEstimate$: of('/estimate-setup/test-link') },
          <any>{ allDrawings$: of([]) },
          <any>{ featureScheduleItems$: of(true) },
          <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } },
          <any>{ checkHideSystems() { return of(false) } }
        );

        const emissions = [];
        subject.menuItems$.subscribe(v => emissions.push(v));

        const staticItems = emissions[0].filter(emission => emission.text === setupTranslationsMenu.estimateSetup);
        expect(staticItems).toEqual([
          { text: setupTranslationsMenu.estimateSetup, link: '/estimate-setup/test-link', dataTest: 'estimate-setup-link' }
        ]);
      });

      it('should NOT display the estimate setup main menu link if featureScheduleItems is false.', () => {
        const setupTranslationsMenu = <any>{ estimateSetup: 'Estimate Setup' };
        const subject = new NavigationService(
          <any>{ selectedEstimate$: of({ physicalDrawings: ["physicalDrawing1"] }), estimateSetupUrlForEstimate$: of('/estimate-setup/test-link') },
          <any>{ allDrawings$: of([]) },
          <any>{ featureScheduleItems$: of(false) },
          <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } },
          <any>{ checkHideSystems() { return of(false) } }
        );

        const emissions = [];
        subject.menuItems$.subscribe(v => emissions.push(v));

        const staticItems = emissions[0].filter(emission => emission.text === setupTranslationsMenu.estimateSetup);
        expect(staticItems).toEqual([]);
      });
    });
  });

  describe('Estimate Setup Horizontal Menu', () => {
    it('should create a list of estimate setup items that includes drawings when no physical drawings exist.', () => {
      const setupTranslationsMenu = <any>{ takeoff: 'Takeoff', drawings: 'Drawings', systems: 'Systems', scheduleItems: 'Schedule Items' };
      const subject = new NavigationService(
        <any>{ selectedEstimate$: of({ physicalDrawings: [] }), estimateSetupUrlForEstimate$: of(undefined) },
        <any>{ allDrawings$: of([]) },
        <any>{ featureScheduleItems$: of(true) },
        <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } },
        <any>{ checkHideSystems() { return of(false) } }
      );

      const emissions = [];
      subject.menuEstimateSetupItems$.subscribe(v => {
        emissions.push(v);
      });

      expect(emissions[0]).toEqual([
        { text: "Drawings", link: 'estimate-setup/drawings', dataTest: 'drawings-link' },
        { text: "Schedule Items", link: 'estimate-setup/scheduleitems', dataTest: 'scheduleitems-link' },
        { id: "estimateSetupSystems", text: "Systems", link: 'estimate-setup/systems', dataTest: 'systems-link' }
      ]);
    });

    it('should not include the Drawings link when physical drawings exist.', () => {
      const subject = new NavigationService(
        <any>{ selectedEstimate$: of({ physicalDrawings: ["physicalDrawing1"] }), estimateSetupUrlForEstimate$: of(undefined) },
        <any>{ allDrawings$: of([]) },
        <any>{ featureScheduleItems$: of(true) },
        <any>{ selectTranslateObject() { return of({}) } },
        <any>{ checkHideSystems() { return of(false) } }
      );

      const emissions = [];
      subject.menuItems$.subscribe(() => {
        subject.menuEstimateSetupItems$.subscribe(v => emissions.push(v));
      });

      expect(emissions[0].find(x => x.dataTest === 'drawings-link')).toBeUndefined();
    });

    it('should not include the Systems link when featureScheduleItems$ is true and checkHideSystems() returns true ', () => {
      const setupTranslationsMenu = <any>{ takeoff: 'Takeoff', drawings: 'Drawings', scheduleItems: 'Schedule Items' };
      const subject = new NavigationService(
        <any>{ selectedEstimate$: of({ physicalDrawings: [] }), estimateSetupUrlForEstimate$: of(undefined) },
        <any>{ allDrawings$: of([]) },
        <any>{ featureScheduleItems$: of(true) },
        <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } },
        <any>{ checkHideSystems() { return of(true) } }
      );

      const emissions = [];
      subject.menuEstimateSetupItems$.subscribe(v => {
        emissions.push(v);
      });

      expect(emissions[0]).toEqual([
        { text: "Drawings", link: 'estimate-setup/drawings', dataTest: 'drawings-link' },
        { text: "Schedule Items", link: 'estimate-setup/scheduleitems', dataTest: 'scheduleitems-link' }
      ]);
    });

    it('should not include the Systems link when featureScheduleItems$ is false and checkHideSystems() returns true ', () => {
      const setupTranslationsMenu = <any>{ takeoff: 'Takeoff', drawings: 'Drawings', scheduleItems: 'Schedule Items' };
      const subject = new NavigationService(
        <any>{ selectedEstimate$: of({ physicalDrawings: [] }), estimateSetupUrlForEstimate$: of(undefined) },
        <any>{ allDrawings$: of([]) },
        <any>{ featureScheduleItems$: of(false) },
        <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } },
        <any>{ checkHideSystems() { return of(true) } }
      );

      const emissions = [];
      subject.menuEstimateSetupItems$.subscribe(v => {
        emissions.push(v);
      });

      expect(emissions[0]).toEqual([
        { text: "Drawings", link: 'estimate-setup/drawings', dataTest: 'drawings-link' },
        { text: "Schedule Items", link: 'estimate-setup/scheduleitems', dataTest: 'scheduleitems-link' }
      ]);
    });
  });
});
