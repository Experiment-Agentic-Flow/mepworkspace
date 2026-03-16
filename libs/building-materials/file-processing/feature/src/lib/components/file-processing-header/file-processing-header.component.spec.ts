import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { ProcessingStep } from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingHeaderComponent } from './file-processing-header.component';

describe('FileProcessingHeaderComponent', () => {
	let component: FileProcessingHeaderComponent;
	let fixture: ComponentFixture<FileProcessingHeaderComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [FileProcessingHeaderComponent],
			providers: [
				{
					provide: ActivatedRoute,
					useValue: {
						params: of({ fileId: 'file-123' }),
					},
				},
			],
		}).compileComponents();

		fixture = TestBed.createComponent(FileProcessingHeaderComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should initialize route fileId signal', () => {
		expect(component.fileId()?.['fileId']).toBe('file-123');
	});

	it('should initialize steps with mapping enabled and other steps disabled', () => {
		expect(component.steps.length).toBe(4);
		expect(component.steps[0]).toMatchObject({ value: ProcessingStep.Mapping, enabled: true });
		expect(component.steps.slice(1).every((step) => !step.enabled)).toBe(true);
	});

	it('should update activeStep when selectStep is called', () => {
		component.selectStep(ProcessingStep.BusinessRules);

		expect(component.activeStep()).toBe(ProcessingStep.BusinessRules);
	});

	it('should toggle required fields popup visibility through methods', () => {
		expect(component.isRequiredFieldsPopupOpen()).toBe(false);

		component.showRequiredFieldsPopup();
		expect(component.isRequiredFieldsPopupOpen()).toBe(true);

		component.hideRequiredFieldsPopup();
		expect(component.isRequiredFieldsPopupOpen()).toBe(false);
	});

	it('should show and hide popup on wrapper mouseenter and mouseleave', () => {
		const host = fixture.nativeElement as HTMLElement;
		const requiredFieldsWrapper = host.querySelector('.required-fields-wrapper') as HTMLDivElement;

		expect(requiredFieldsWrapper).toBeTruthy();
		expect(host.querySelector('.popup-content')).toBeNull();

		requiredFieldsWrapper.dispatchEvent(new Event('mouseenter'));
		fixture.detectChanges();

		expect(component.isRequiredFieldsPopupOpen()).toBe(true);
		expect(host.querySelector('.popup-content')).toBeTruthy();

		requiredFieldsWrapper.dispatchEvent(new Event('mouseleave'));
		fixture.detectChanges();

		expect(component.isRequiredFieldsPopupOpen()).toBe(false);
		expect(host.querySelector('.popup-content')).toBeNull();
	});
});
