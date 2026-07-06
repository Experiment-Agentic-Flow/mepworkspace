import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTooltipComponent } from 'devextreme-angular';
import { SegmentedToggleButtonComponent } from './segmented-toggle-button.component';
import { beforeEach, describe, jest, expect, it } from '@jest/globals';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';

describe('SegmentedToggleButtonComponent', () => {
	let component: SegmentedToggleButtonComponent;
	let fixture: ComponentFixture<SegmentedToggleButtonComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [SegmentedToggleButtonComponent],
		})
			.overrideComponent(SegmentedToggleButtonComponent, {
				remove: { imports: [DxTooltipComponent] },
				add: { imports: [DevextremeTestDoublesModule] },
			})
			.compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SegmentedToggleButtonComponent);
		component = fixture.componentInstance;
		fixture.componentRef.setInput('isActive', false);
		fixture.componentRef.setInput('leftIcon', 'left-icon.svg');
		fixture.componentRef.setInput('leftTooltip', 'left tooltip');
		fixture.componentRef.setInput('rightIcon', 'right-icon.svg');
		fixture.componentRef.setInput('rightTooltip', 'right tooltip');
		fixture.detectChanges();
	});

	it('should render both sides when initialized', () => {
		expect(fixture.nativeElement.querySelectorAll('.view-toggle-btn__side')).toHaveLength(2);
	});

	it('should emit the toggled state when clicked', () => {
		const emitSpy = jest.spyOn(component.toggleChange, 'emit');

		component.onToggleClick();

		expect(emitSpy).toHaveBeenCalledWith(true);
	});
});
