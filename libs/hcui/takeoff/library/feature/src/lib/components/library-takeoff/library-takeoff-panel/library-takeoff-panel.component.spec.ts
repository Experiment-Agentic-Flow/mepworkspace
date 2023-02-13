import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { Subject } from 'rxjs';
import { LibraryTakeoffPanelComponent } from './library-takeoff-panel.component';

describe('LibraryTakeoffPanelComponent', () => {
  let sharedTakeoffFacade: any;

  beforeEach(waitForAsync(() => {
    sharedTakeoffFacade = {
      activeTakeoff$: new Subject(),
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, StoreModule.forRoot({})],
      declarations: [LibraryTakeoffPanelComponent],
      providers: [
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
        Store,
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(LibraryTakeoffPanelComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set activeTakeoff when active takeoff changes', () => {
    const fixture = TestBed.createComponent(LibraryTakeoffPanelComponent);
    const component = fixture.componentInstance;

    const activeTakeoff = { id: 1 };
    sharedTakeoffFacade.activeTakeoff$.next(activeTakeoff);

    expect(component.activeTakeoff).toEqual(<any>activeTakeoff);
  });
});
