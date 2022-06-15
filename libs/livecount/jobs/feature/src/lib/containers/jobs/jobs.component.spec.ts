import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { MockComponent } from 'ng-mocks';
import { StateService } from '../../application-services/state.service';
import { CopyJobComponent } from '../../components/copy-job/copy-job.component';
import { JobsComponent } from './jobs.component';

@Component({ selector: 'mep-estimate-grid', template: 'content' })
class ViewEstimatesStubComponent {}

describe('JobsComponent', () => {
  let component: JobsComponent;
  let fixture: ComponentFixture<JobsComponent>;

  beforeEach(async () => {

    const stateServiceStub = {
      loadAllEstimates(){}
    };
    
    await TestBed.configureTestingModule({
      imports: [RouterModule.forRoot([])],
      declarations: [
        JobsComponent, 
        ViewEstimatesStubComponent,
        MockComponent(CopyJobComponent),
      ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(JobsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onCloseCopyJobPopup', () => {
    it('should set isCopyJobPopUpVisible to false and reload all the estimates if the copyJobResult is not null', () => {      
      const stateService: StateService = TestBed.inject(StateService);
      spyOn(stateService, "loadAllEstimates");
      component.isCopyJobPopUpVisible = true;

      component.onCloseCopyJobPopup({id: "1234"});

      expect(component.isCopyJobPopUpVisible).toBe(false);
      expect(stateService.loadAllEstimates).toHaveBeenCalled();
    });

    it('should set isCopyJobPopUpVisible to false but not reload all the estimates if the copyJobResult is null', () => {
      const stateService: StateService = TestBed.inject(StateService);
      spyOn(stateService, "loadAllEstimates");
      component.isCopyJobPopUpVisible = true;

      component.onCloseCopyJobPopup(null);

      expect(component.isCopyJobPopUpVisible).toBe(false);
      expect(stateService.loadAllEstimates).not.toHaveBeenCalled();
    });
  });

  describe('onCopyEstimate', () => {
    it('should set isCopyJobPopUpVisible to true and the selectedEstimate to the estimate that was selected to copy', () => {
      component.isCopyJobPopUpVisible = false;
      component.selectedEstimate = null;

      component.onCopyEstimate(<any>{id: "1234"});

      expect(component.isCopyJobPopUpVisible).toEqual(true);
      expect(component.selectedEstimate).toEqual(<any>{id: "1234"});
    });
  });
});
