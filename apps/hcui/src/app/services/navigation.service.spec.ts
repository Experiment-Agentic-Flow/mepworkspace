import { NavigationService } from "./navigation.service";
import { of } from "rxjs";

describe('Navigation service', () => {
  it('menuItems$ static menu items are correct', () => {
    const setupTranslationsMenu = <any>{ drawings: 'Drawings', systems: 'Systems', takeoff: 'Takeoff', summary: 'Summary', closeout: 'Closeout' };
    const subject = new NavigationService(
      <any>{ selectedEstimates$: of({ physicalDrawings: [] }), estimateSetupUrlForEstimate$: of(undefined) },
      <any>{ allDrawings$: of([]) },
      <any>{ featurePhysicalDrawings$: of(true), featureScheduleItems$: of(false) },
      <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } }
    );

    const emissions = [];
    subject.menuItems$.subscribe(v => emissions.push(v));

    const staticItems = emissions[0].filter(emission => emission.text !== setupTranslationsMenu.takeoff);
    expect(staticItems).toEqual([
      { text: setupTranslationsMenu.drawings, link: '/drawings', dataTest: 'drawings-link' },
      { text: setupTranslationsMenu.systems, link: '/systems', dataTest: 'systems-link' },
      { text: setupTranslationsMenu.summary, link: '/summary', dataTest: 'summary-link' },
      { text: setupTranslationsMenu.closeout, link: '/closeout', dataTest: 'closeout-link' }
    ]);
  });

  it('menuItems$ should include all items when there is no estimate selected as the service is called on every page', () => {
    // note: only certain pages will actually show the menu items but there may not always be a selected estimate when the list of menuitems is evaluated so this makes sure
    // in this case that all menu items are returned even if they are not shown
    const setupTranslationsMenu = <any>{ drawings: 'Drawings', systems: 'Systems', takeoff: 'Takeoff', summary: 'Summary', closeout: 'Closeout' };
    const subject = new NavigationService(
      <any>{ selectedEstimates$: of(undefined), estimateSetupUrlForEstimate$: of(undefined) },
      <any>{ allDrawings$: of([]) },
      <any>{ featurePhysicalDrawings$: of(false), featureScheduleItems$: of(false) },
      <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } }
    );

    const emissions = [];
    subject.menuItems$.subscribe(v => emissions.push(v));

    expect(emissions).toEqual(
      [[
        { text: setupTranslationsMenu.drawings, link: '/drawings', dataTest: 'drawings-link' },
        { text: setupTranslationsMenu.systems, link: '/systems', dataTest: 'systems-link' },
        { text: setupTranslationsMenu.takeoff, link: '/ticksheet', dataTest: 'takeoff-link' },
        { text: setupTranslationsMenu.summary, link: '/summary', dataTest: 'summary-link' },
        { text: setupTranslationsMenu.closeout, link: '/closeout', dataTest: 'closeout-link' }
      ]]);
  });

  it('menuItems$ should remove drawings from the menu if there are physical drawings and physical drawings feature flag is set to true', () => {
    const setupTranslationsMenu = <any>{ drawings: 'Drawings' };
    const subject = new NavigationService(
      <any>{ selectedEstimates$: of({ physicalDrawings: ["physicalDrawing1"] }), estimateSetupUrlForEstimate$: of(undefined) },
      <any>{ allDrawings$: of([]) },
      <any>{ featurePhysicalDrawings$: of(true), featureScheduleItems$: of(true) },
      <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } }
    );

    const emissions = [];
    subject.menuItems$.subscribe(v => emissions.push(v));

    const staticItems = emissions[0].filter(emission => emission.text === setupTranslationsMenu.drawings);
    expect(staticItems).toEqual([]);
  });

  it('menuItems$ should show drawings in the menu if there are physical drawings and physical drawings feature flag is set to false', () => {
    const setupTranslationsMenu = <any>{ drawings: 'Drawings' };
    const subject = new NavigationService(
      <any>{ selectedEstimates$: of({ physicalDrawings: ["physicalDrawing1"] }), estimateSetupUrlForEstimate$: of(undefined) },
      <any>{ allDrawings$: of([]) },
      <any>{ featurePhysicalDrawings$: of(false), featureScheduleItems$: of(false) },
      <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } }
    );

    const emissions = [];
    subject.menuItems$.subscribe(v => {
      console.log(v);
      emissions.push(v);

    });
    const staticItems = emissions[0].filter(emission => emission.text === setupTranslationsMenu.drawings);
    expect(staticItems).toEqual([
      { text: setupTranslationsMenu.drawings, link: '/drawings', dataTest: 'drawings-link' }
    ]);
  });

  it('menuItems$ Takeoff should navigate to /ticksheet when there are no digital drawings.', () => {
    const setupTranslationsMenu = <any>{ takeoff: 'Takeoff' };
    const subject = new NavigationService(
      <any>{ selectedEstimates$: of({ physicalDrawings: [] }), estimateSetupUrlForEstimate$: of(undefined) },
      <any>{ allDrawings$: of([]) },
      <any>{ featurePhysicalDrawings$: of(true), featureScheduleItems$: of(true) },
      <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } }
    );
    const emissions = [];
    subject.menuItems$.subscribe(v => emissions.push(v));

    const staticItems = emissions[0].filter(emission => emission.text === setupTranslationsMenu.takeoff);
    expect(staticItems).toEqual([
      { text: setupTranslationsMenu.takeoff, link: '/ticksheet', dataTest: 'takeoff-link' }
    ]);
  });

  it('menuItems$ Takeoff should navigate to /takeoff when there are digital drawings.', () => {
    const setupTranslationsMenu = <any>{ takeoff: 'Takeoff' };
    const subject = new NavigationService(
      <any>{ selectedEstimates$: of({ physicalDrawings: [] }), estimateSetupUrlForEstimate$: of(undefined) },
      <any>{ allDrawings$: of([{ isDigitalDrawing: true }]) },
      <any>{ featurePhysicalDrawings$: of(true), featureScheduleItems$: of(true) },
      <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } }
    );

    const emissions = [];
    subject.menuItems$.subscribe(v => emissions.push(v));

    const staticItems = emissions[0].filter(emission => emission.text === setupTranslationsMenu.takeoff);
    expect(staticItems).toEqual([
      { text: setupTranslationsMenu.takeoff, link: '/takeoff', dataTest: 'takeoff-link' }
    ]);
  });

  it('menuItems$ Takeoff should navigate to /ticksheet when there are physical drawings.', () => {
    const setupTranslationsMenu = <any>{ takeoff: 'Takeoff' };
    const subject = new NavigationService(
      <any>{ selectedEstimates$: of({ physicalDrawings: ["physicalDrawing1"] }), estimateSetupUrlForEstimate$: of(undefined) },
      <any>{ allDrawings$: of([]) },
      <any>{ featurePhysicalDrawings$: of(true), featureScheduleItems$: of(true) },
      <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } }
    );

    const emissions = [];
    subject.menuItems$.subscribe(v => emissions.push(v));

    const staticItems = emissions[0].filter(emission => emission.text === setupTranslationsMenu.takeoff);
    expect(staticItems).toEqual([
      { text: setupTranslationsMenu.takeoff, link: '/ticksheet', dataTest: 'takeoff-link' }
    ]);
  });

  it('menuEstimateSetupItems$ Should create a list of estimate setup items.', () => {
    const setupTranslationsMenu = <any>{ takeoff: 'Takeoff' };
    const subject = new NavigationService(
      <any>{ selectedEstimates$: of({ physicalDrawings: [] }), estimateSetupUrlForEstimate$: of(undefined) },
      <any>{ allDrawings$: of([]) },
      <any>{ featurePhysicalDrawings$: of(true), featureScheduleItems$: of(true) },
      <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } }
    );

    const emissions = [];
    subject.menuItems$.subscribe(() => {
      subject.menuEstimateSetupItems$.subscribe(v => emissions.push(v));
    });

    expect(emissions).toEqual([[
      { text: "Drawings", link: 'estimate-setup/drawings', dataTest: 'drawings-link' },
      { text: "Schedule items", link: 'estimate-setup/scheduleitems', dataTest: 'scheduleitems-link' },
      { text: "Systems", link: 'estimate-setup/systems', dataTest: 'systems-link' }
    ]]);
  });

  it('menuEstimateSetupItems$ Should not include the Drawings link when physical drawings exist.', () => {
    const setupTranslationsMenu = <any>{ takeoff: 'Takeoff' };
    const subject = new NavigationService(
      <any>{ selectedEstimates$: of({ physicalDrawings: ["physicalDrawing1"] }), estimateSetupUrlForEstimate$: of(undefined) },
      <any>{ allDrawings$: of([]) },
      <any>{ featurePhysicalDrawings$: of(true), featureScheduleItems$: of(true) },
      <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } }
    );

    const emissions = [];
    subject.menuItems$.subscribe(() => {
      subject.menuEstimateSetupItems$.subscribe(v => emissions.push(v));
    });

    expect(emissions).toEqual([[
      { text: "Schedule items", link: 'estimate-setup/scheduleitems', dataTest: 'scheduleitems-link' },
      { text: "Systems", link: 'estimate-setup/systems', dataTest: 'systems-link' }
    ]]);
  });

  it('menuItems$ Default link for estimate setup should be the same url passed in from estimateSetupUrlForEstimate$.', () => {
    const setupTranslationsMenu = <any>{ estimateSetup: 'Estimate Setup' };
    const subject = new NavigationService(
      <any>{ selectedEstimates$: of({ physicalDrawings: ["physicalDrawing1"] }), estimateSetupUrlForEstimate$: of('/estimate-setup/test-link') },
      <any>{ allDrawings$: of([]) },
      <any>{ featurePhysicalDrawings$: of(true), featureScheduleItems$: of(true) },
      <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } }
    );

    const emissions = [];
    subject.menuItems$.subscribe(v => emissions.push(v));

    const staticItems = emissions[0].filter(emission => emission.text === setupTranslationsMenu.estimateSetup);
    expect(staticItems).toEqual([
      { text: setupTranslationsMenu.estimateSetup, link: '/estimate-setup/test-link', dataTest: 'estimate-setup-link' }
    ]);
  });

  it('menuItems$ should not include estimate setup if featurescheduleitems is false.', () => {
    const setupTranslationsMenu = <any>{ estimateSetup: 'Estimate Setup' };
    const subject = new NavigationService(
      <any>{ selectedEstimates$: of({ physicalDrawings: ["physicalDrawing1"] }), estimateSetupUrlForEstimate$: of('/estimate-setup/test-link') },
      <any>{ allDrawings$: of([]) },
      <any>{ featurePhysicalDrawings$: of(true), featureScheduleItems$: of(false) },
      <any>{ selectTranslateObject() { return of(setupTranslationsMenu) } }
    );

    const emissions = [];
    subject.menuItems$.subscribe(v => emissions.push(v));

    const staticItems = emissions[0].filter(emission => emission.text === setupTranslationsMenu.estimateSetup);
    expect(staticItems).toEqual([]);
  });
});