import { computed, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Injectable()
export class FileProcessingPermissionService {
  private readonly authFacade = inject(MepAuthenticateFacade);
  private readonly fileProcessingFacade = inject(FileProcessingFacade);

  private readonly currentUser = toSignal(this.authFacade.userName$, { initialValue: '' });
  private readonly fileProcessingJob = toSignal(this.fileProcessingFacade.fileProcessingJob$, { initialValue: null });

  private readonly isAssignedUser = computed(() => {
    const userEmail = this.currentUser();
    const job = this.fileProcessingJob();

    if (!userEmail || !job) {
      return false;
    }

    return job.assignedTo.toLowerCase() === userEmail.toLowerCase();
  });

  readonly canEdit = computed(() => {
    const isAssigned = this.isAssignedUser();

    return isAssigned;
  });

  readonly isReadOnly = computed(() => !this.canEdit());
}
