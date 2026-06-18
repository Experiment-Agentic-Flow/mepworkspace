import { ComponentFixture, TestBed } from "@angular/core/testing";
import { UpdateHistoryModalComponent } from "./update-history-modal.component";
import { StateService } from "../../application-services/state.service";
import { EMPTY, Subject } from "rxjs";
import { Activity, DistributorOnboardingFacade } from "@hcworkspace/admin-assist-portal/distributor-integrations/data-access";
import { CUSTOM_ELEMENTS_SCHEMA, EventEmitter, NO_ERRORS_SCHEMA } from "@angular/core";
import { ToastMessageConfig } from "@hcworkspace/admin-assist-portal/app";

describe('UpdateHistoryModalComponent', () => {
  let component: UpdateHistoryModalComponent;
  let fixture: ComponentFixture<UpdateHistoryModalComponent>;
  let failureSubject = new Subject<void>();
  let activitiesSubject = new Subject<Array<Activity>>();

  const mockActivities: Array<Activity> = [
    {
      action: 'Test Action',
      actionBy: 'Test User',
      actionDateTimeUtc: '2024-01-01T00:00:00Z',
      activityId: '123',
      integrationStatus: 'Completed',
      transitionStatus: 'Success'
    } as Activity
  ] as Array<Activity>;

  const stateServiceStub = {
    showToastMessage: jest.fn()
  } as Partial<StateService>;

  const facadeStub = {
    getActivities: jest.fn(),
    activities$: EMPTY,
    isLoadActivitiesFailure$: failureSubject.asObservable()
  } as Partial<DistributorOnboardingFacade>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [],
      declarations: [UpdateHistoryModalComponent],
      providers: [
        { provide: StateService, useValue: stateServiceStub },
        { provide: DistributorOnboardingFacade, useValue: facadeStub }
      ],
      schemas:[CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(UpdateHistoryModalComponent);
    component = fixture.componentInstance;

    component.openModalEvent = new EventEmitter<any>();

    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks(); 
  });

  it('component should be created', () => {
    expect(component).toBeTruthy();
  });

  it('should close the modal when closeBtnClick is called', () => {
    let dialog = document.createElement('dialog');
    dialog.id = 'updateHistoryModal';
    dialog.close = jest.fn();
    document.body.appendChild(dialog);

    component.closeBtnClick();

    expect(dialog.close).toHaveBeenCalled();
    dialog.remove();
  });

  describe('openModalEvent', () => {
    let dialog: HTMLDialogElement;

    beforeEach(() => {
      dialog = document.createElement('dialog');
      dialog.id = 'updateHistoryModal';
      dialog.showModal = jest.fn();
      document.body.appendChild(dialog);
    });

    afterEach(() => {
      dialog.remove();
    });

    it('should open the modal when openModalEvent is emitted', async () => {
      component.openModalEvent.emit("test-integration-id");

      expect(dialog.showModal).toHaveBeenCalled();
    });

    it('should set isLoading to true and clear activities when openModalEvent is emitted', () => {
      component.activities = mockActivities;

      component.openModalEvent.emit("test-integration-id");

      expect(component.isLoading).toBe(true);
      expect(component.activities).toEqual([]);
    });

    it('should call loadActivities with the correct integrationId provided by the event', () => {
      const loadActivitiesSpy = jest.spyOn(component as any, 'loadActivities');

      component.openModalEvent.emit("test-integration-id");

      expect(loadActivitiesSpy).toHaveBeenCalledWith("test-integration-id");
    });
  });

  describe('loadActivities', () => {
    let stateService: StateService;
    let distributorOnboardingFacade: DistributorOnboardingFacade;

    beforeEach(() => {
      stateService = TestBed.inject(StateService);
      distributorOnboardingFacade = TestBed.inject(DistributorOnboardingFacade);

      failureSubject = new Subject<void>();
      activitiesSubject = new Subject<Array<Activity>>();

      distributorOnboardingFacade.activities$ = activitiesSubject.asObservable();
      distributorOnboardingFacade.isLoadActivitiesFailure$ = failureSubject.asObservable();
    });

    it('should call getActivities with the correct integrationId', () => {
      const getActivitiesSpy = jest.spyOn(distributorOnboardingFacade, 'getActivities');

      component['loadActivities']("123");

      expect(getActivitiesSpy).toHaveBeenCalledWith("123");
    });

    it('should show error toast when load activities fails', () => {
      const showToastMessageSpy = jest.spyOn(stateService, 'showToastMessage');

      component.isLoading = true;
      component['loadActivities']("123");

      failureSubject.next();

      expect(component.isLoading).toBe(false);
      expect(showToastMessageSpy).toHaveBeenCalledWith(
        new ToastMessageConfig('Failed to load history.', 'error')
      );
    });

    it('should not populate the activities array when response is null', () => {
      component['loadActivities']("123");

      activitiesSubject.next(null as unknown as Array<Activity>);

      expect(component.activities).toEqual([]);
    });

    it('should populate the activities array with the response returned by the backend', () => {
      let fixture = TestBed.createComponent(UpdateHistoryModalComponent);
      let component = fixture.componentInstance;

      component.isLoading = true;
      component.openModalEvent = new EventEmitter<any>();

      fixture.detectChanges();
      activitiesSubject.next(mockActivities);

      expect(component.isLoading).toBe(false);
      expect(component.activities).toEqual(mockActivities);
    });
  });
});