import { signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SelectionInfo } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { LinkToEstimatingComponent } from './link-to-estimating.component';

describe('LinkToEstimatingPanelComponent', () => {
  let component: LinkToEstimatingComponent;
  let fixture: ComponentFixture<LinkToEstimatingComponent>;

  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

  beforeEach(() => {
    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canLinkToEstimating() {
        return signal(true);
      },
      get selectionInfo() {
        return signal({ groupId: 'annotation-group-id', coords: { x: 10, y: 20 } } as SelectionInfo);
      },
      linkToEstimating: jest.fn().mockName('linkToEstimating'),
    });

    TestBed.configureTestingModule({
      declarations: [],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        LinkToEstimatingComponent,
      ],
      providers: [
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(LinkToEstimatingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  describe('linkToEstimating', () => {
    it('should call linkToEstimating from SharedGraphicalTakeoffFacade', () => {
      expect(createComponent().linkToEstimating()).toBe(sharedGraphicalTakeoffFacade.linkToEstimating());
    });
  });
});
