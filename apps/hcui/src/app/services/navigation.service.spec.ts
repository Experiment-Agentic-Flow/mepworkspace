
import { NavigationService } from "./navigation.service";
import { of } from "rxjs";

describe('Navigation service', () => {
  it('menuItems$ static menu items are correct', () => {
    const subject = new NavigationService(<any>{ selectedEstimates$: of({physicalDrawings: []}) }, <any>{ allDrawings$: of([]) })

    const emissions = [];
    subject.menuItems$.subscribe(v => emissions.push(v));

    const staticItems = emissions[0].filter(emission => emission.text !== 'Takeoff');
    expect(staticItems).toEqual([
      { text: 'Drawings', link: '/drawings', dataTest : 'drawings-link' },
      { text: 'Systems', link: '/picklist', dataTest : 'systems-link'},
      { text: 'Summary', link: '/summary', dataTest :  'summary-link'   },
      { text: 'Closeout', link: '/closeout' , dataTest : 'closeout-link' }
    ]);
  });

  it('menuItems$ should remove drawings from menu if there are physical drawings', () => {
    const subject = new NavigationService(<any>{ selectedEstimates$: of({physicalDrawings: ["physicalDrawing1"]}) }, <any>{ allDrawings$: of([]) })

    const emissions = [];
    subject.menuItems$.subscribe(v => emissions.push(v));
    const staticItems = emissions[0].filter(emission => emission.text !== 'Takeoff');
    expect(staticItems).toEqual([
      { text: 'Systems', link: '/picklist', dataTest : 'systems-link'},
      { text: 'Summary', link: '/summary', dataTest :  'summary-link'   },
      { text: 'Closeout', link: '/closeout' , dataTest : 'closeout-link' }
    ]);
  });

  it('menuItems$ Takeoff should navigate to /ticksheet when there are no digital drawings.', () => {
    const subject = new NavigationService(<any>{ selectedEstimates$: of({physicalDrawings: []}) }, <any>{ allDrawings$: of([]) })
    const emissions = [];
    subject.menuItems$.subscribe(v => emissions.push(v));

    const staticItems = emissions[0].filter(emission => emission.text === 'Takeoff');
    expect(staticItems).toEqual([
      { text: 'Takeoff', link: '/ticksheet', dataTest : 'takeoff-link' }
    ]);
  });

  it('menuItems$ Takeoff should navigate to /takeoff when there are digital drawings.', () => {
    const subject = new NavigationService(<any>{ selectedEstimates$: of({physicalDrawings: []}) },<any>{ allDrawings$: of([{ isDigitalDrawing: true}]) })

    const emissions = [];
    subject.menuItems$.subscribe(v => emissions.push(v));

    const staticItems = emissions[0].filter(emission => emission.text === 'Takeoff');
    expect(staticItems).toEqual([
      { text: 'Takeoff', link: '/takeoff', dataTest : 'takeoff-link' }
    ]);
  });

  it('menuItems$ Takeoff should navigate to /ticksheet when there are physical drawings drawings.', () => {
    const subject = new NavigationService(<any>{ selectedEstimates$: of({physicalDrawings: ["physicalDrawing1"]}) },<any>{ allDrawings$: of([]) })

    const emissions = [];
    subject.menuItems$.subscribe(v => emissions.push(v));

    const staticItems = emissions[0].filter(emission => emission.text === 'Takeoff');
    expect(staticItems).toEqual([
      { text: 'Takeoff', link: '/ticksheet', dataTest : 'takeoff-link' }
    ]);
  });
});