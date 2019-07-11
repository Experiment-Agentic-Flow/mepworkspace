import { NavigationService } from "./navigation.service";
import { of } from "rxjs";

describe('Navigation service', () => {
  it('menuItems$ static menu items are correct', () => {
    const subject = new NavigationService(<any>{ allDrawings$: of([]) })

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

  it('menuItems$ Takeoff should navigate to /ticksheet when there are no physical drawings.', () => {
    const subject = new NavigationService(<any>{ allDrawings$: of([]) })

    const emissions = [];
    subject.menuItems$.subscribe(v => emissions.push(v));

    const staticItems = emissions[0].filter(emission => emission.text === 'Takeoff');
    expect(staticItems).toEqual([
      { text: 'Takeoff', link: '/ticksheet', dataTest : 'takeoff-link' }
    ]);
  });

  it('menuItems$ Takeoff should navigate to /takeoff when there are physical drawings.', () => {
    const subject = new NavigationService(<any>{ allDrawings$: of([{ isPhysicalDrawing: true}]) })

    const emissions = [];
    subject.menuItems$.subscribe(v => emissions.push(v));

    const staticItems = emissions[0].filter(emission => emission.text === 'Takeoff');
    expect(staticItems).toEqual([
      { text: 'Takeoff', link: '/takeoff', dataTest : 'takeoff-link' }
    ]);
  });
});