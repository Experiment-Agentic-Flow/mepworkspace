import {
	AfterViewInit,
	ChangeDetectionStrategy,
	Component,
	ElementRef,
	ViewChild,
	effect,
	input,
	output,
	signal,
} from '@angular/core';

type FabuiModalMode = 'modal' | 'non-modal';
type FabuiModalHorizontalPosition = 'left' | 'center' | 'right';
type FabuiModalVerticalPosition = 'bottom' | 'center' | 'top';

@Component({
	selector: 'fabui-modal',
	templateUrl: './fabui-modal.component.html',
	styleUrls: ['./fabui-modal.component.scss'],
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabuiModalComponent implements AfterViewInit {
	@ViewChild('dialog', { static: true })
	private dialogRef!: ElementRef<HTMLDialogElement>;

	open = input(false);
	mode = input<FabuiModalMode>('modal');
	closeOnBackdrop = input(true);
	closeOnEsc = input(true);
	returnValue = input<string | undefined>(undefined);
	ariaLabel = input<string | null>(null);
	showClose = input(true);
	horizontalPosition = input<FabuiModalHorizontalPosition>('center');
	verticalPosition = input<FabuiModalVerticalPosition>('center');
	fullscreen = input(false);

	opened = output<void>();
	closed = output<string | undefined>();
	canceled = output<void>();
	backdropClick = output<void>();
	openChange = output<boolean>();

	private viewReady = signal(false);

	constructor() {
		effect(() => {
			if (!this.viewReady()) {
				return;
			}

			this.applyOpenState(this.open());
		});
	}

	ngAfterViewInit(): void {
		this.viewReady.set(true);
		this.applyOpenState(this.open());
	}

	openDialog(): void {
		this.applyOpenState(true);
		this.openChange.emit(true);
	}

	closeDialog(value?: string): void {
		const dialog = this.dialogRef.nativeElement;
		if (!dialog.open) {
			return;
		}

		const resolvedValue = value ?? this.returnValue();
		if (resolvedValue !== undefined) {
			dialog.close(resolvedValue);
		} else {
			dialog.close();
		}
	}

	toggleDialog(): void {
		if (this.dialogRef.nativeElement.open) {
			this.closeDialog();
		} else {
			this.openDialog();
		}
	}

	onDialogClose(event: Event): void {
		const dialog = event.currentTarget as HTMLDialogElement | null;
		this.closed.emit(dialog?.returnValue || undefined);
		this.openChange.emit(false);
	}

	onDialogCancel(event: Event): void {
		if (!this.closeOnEsc()) {
			event.preventDefault();
			return;
		}

		this.canceled.emit();
	}

	onBackdropClick(event: MouseEvent): void {
		const dialog = this.dialogRef.nativeElement;
		if (event.target !== dialog) {
			return;
		}

		this.backdropClick.emit();
		if (this.closeOnBackdrop()) {
			this.closeDialog();
		}
	}

	private applyOpenState(shouldOpen: boolean): void {
		const dialog = this.dialogRef.nativeElement;

		if (shouldOpen && !dialog.open) {
			if (this.mode() === 'modal') {
				dialog.showModal();
			} else {
				dialog.show();
			}
			this.opened.emit();
			return;
		}

		if (!shouldOpen && dialog.open) {
			this.closeDialog();
		}
	}
}
