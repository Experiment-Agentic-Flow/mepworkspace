import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { tidAccessToken, tidAccessTokenExpirationDate } from '../../utils/access';
import { LiveCountInternalApi } from '../../utils/livecount-internal.api';
import { LiveCountLegacyHttpApi } from '../../utils/livecount-legacy-http.api';
import { LiveCountMessageApi } from '../../utils/livecount-message.api';
import { storedSignal } from '../../utils/stored-signal';
import {
  lcInternalApiUrl,
  lcInternalApiUrls,
  lcLegacyApiUrl,
  lcLegacyApiUrls,
  lcMessageProtocol,
  lcMessageProtocols,
  lcSignalrUrl,
  lcSignalrUrls,
  livecountUrl,
  livecountUrls,
  loginEnvironment,
  loginEnvironments,
} from '../../utils/studio-env';
import { CopyJobComponent } from '../copy-job.component';
import { CustomerDataComponent } from '../customer-data.component';
import { JsonTableComponent } from '../json-table.component';
import { NavigationDropdownComponent } from '../navigation-dropdown.component';
import { PaginatedRequestComponent } from '../paginated-request.component';

@Component({
  imports: [
    CopyJobComponent,
    CustomerDataComponent,
    FormsModule,
    JsonTableComponent,
    NavigationDropdownComponent,
    PaginatedRequestComponent,
    RouterModule,
  ],
  selector: 'lcs-main',
  templateUrl: './main.component.html',
  styleUrl: './main.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainComponent {
  title = 'livecount-studio';

  readonly loginEnvironments = loginEnvironments;
  readonly loginEnvironment = loginEnvironment;

  readonly livecountUrls = livecountUrls;
  readonly livecountUrl = livecountUrl;

  readonly lcInternalApiUrls = lcInternalApiUrls;
  readonly lcInternalApiUrl = lcInternalApiUrl;

  readonly lcLegacyApiUrls = lcLegacyApiUrls;
  readonly lcLegacyApiUrl = lcLegacyApiUrl;

  readonly lcSignalrUrls = lcSignalrUrls;
  readonly lcSignalrUrl = lcSignalrUrl;

  readonly lcMessageProtocols = lcMessageProtocols;
  readonly lcMessageProtocol = lcMessageProtocol;

  readonly loginWithAccessTokenUrl = computed(() => {
    if (!livecountUrl()) {
      return undefined;
    }

    const accessToken = tidAccessToken() || '';
    return this.sanitizer.bypassSecurityTrustResourceUrl(
      lcMessageProtocol() === 'WebView / iframe'
        ? `${livecountUrl()}/embed/login?access_token=${accessToken}`
        : `${livecountUrl()}/home/login2?accesstoken=${accessToken}`
    );
  });

  readonly jobId = storedSignal('jobId', '');
  readonly jobIndustry = storedSignal('jobIndustry', 'Electrical');
  readonly jobIndustries = Object.freeze([
    'Mechanical',
    'Electrical',
    'ICT',
    'SheetMetal',
    'SpecialtyConstruction',
    'GeneralConstruction',
  ]);

  readonly modelId = signal('');

  readonly legacyHttpApi = new LiveCountLegacyHttpApi();

  readonly internalApi = new LiveCountInternalApi();

  readonly jsonLegacyDrawingsDialog = viewChild<ElementRef<HTMLDialogElement>>('jsonLegacyDrawingsDialog');
  readonly jsonJobsDialog = viewChild<ElementRef<HTMLDialogElement>>('jsonJobsDialog');
  readonly jsonMeasurementsDialog = viewChild<ElementRef<HTMLDialogElement>>('jsonMeasurementsDialog');
  readonly jsonTakeoffItemsDialog = viewChild<ElementRef<HTMLDialogElement>>('jsonTakeoffItemsDialog');
  readonly jsonModelsDialog = viewChild<ElementRef<HTMLDialogElement>>('jsonModelsDialog');
  readonly copyJobDialog = viewChild(CopyJobComponent);

  readonly livecountFrame = viewChild<ElementRef<HTMLIFrameElement>>('livecountFrame');
  readonly livecountWindow = computed(() => this.livecountFrame()?.nativeElement.contentWindow ?? undefined);

  readonly messageApi = new LiveCountMessageApi(this.livecountWindow);

  constructor(private sanitizer: DomSanitizer) {
    console.log('session exp date', tidAccessTokenExpirationDate());

    effect(() => {
      if (this.messageApi.ready()) {
        untracked(() => this.setJobActive());
      }
    });
  }

  refreshLogin() {
    location.href = '/login';
  }

  clearJob() {
    this.jobId.set('');
    location.href = '/login';
  }

  setJobActive() {
    this.messageApi.sendMessage({
      action: 'setJobActive',
      actionParams: { id: this.jobId() },
    });
  }

  updateJob(props: { industry?: string }) {
    this.messageApi.sendMessage({
      action: 'updateJob',
      actionParams: { id: this.jobId(), ...props },
    });
  }

  createJob() {
    const jobId = crypto.randomUUID();
    const jobName = prompt('Enter new job name:', 'LC Studio Job');
    if (!jobName) {
      return;
    }

    this.legacyHttpApi
      .createJob(jobId, jobName)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(await response.text());
        }

        this.jobId.set(jobId);
        this.setJobActive();
      })
      .catch((error) => {
        console.error('Failed to create job', error);
        alert(`Failed to create job\n${error?.message || error}`);
      });
  }

  readonly canOpenCopyJobDialog = computed(() => {
    const validJobId = this.jobId().trim().length > 0;
    return validJobId;
  });

  openCopyJobDialog() {
    this.copyJobDialog()?.open();
  }

  handleCopyJobSuccess(newJobId: string) {
    this.jobId.set(newJobId);
    this.setJobActive();
  }

  readonly getLegacyDrawingsRequest = signal<RequestResult<any[]>>({ status: 'none' });

  getLegacyDrawings() {
    this.legacyHttpApi
      .getDrawingsByJobId(this.jobId())
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(await response.text());
        }
        const data = (await response.json()).data;
        this.getLegacyDrawingsRequest.set({ status: 'success', data });
      })
      .catch((error) => {
        this.getLegacyDrawingsRequest.set({ status: 'error', message: error?.message || String(error) });
      });

    this.getLegacyDrawingsRequest.set({ status: 'pending' });
    this.jsonLegacyDrawingsDialog()?.nativeElement.showModal();
  }

  async createPhysicalDrawing() {
    await this.legacyHttpApi.createPhysicalDrawing(this.jobId());
    // TODO: alert on error
  }

  readonly jobsInitialRequest = (page: { index: number; size: number }) => {
    return this.internalApi.getJobs(page).then(async (response) => {
      if (!response.ok) {
        throw new Error(await response.text());
      }
      const jobs = await response.json();
      return jobs;
    });
  };

  showJobsDialog() {
    this.jsonJobsDialog()?.nativeElement.showModal();
  }

  readonly takeoffItemsInitialRequest = (page: { index: number; size: number }) => {
    return this.internalApi.getTakeoffItems(this.jobId(), this.modelId(), page).then(async (response) => {
      if (!response.ok) {
        throw new Error(await response.text());
      }
      const items = await response.json();
      return items;
    });
  };

  showTakeoffItemsDialog() {
    this.jsonTakeoffItemsDialog()?.nativeElement.showModal();
  }

  readonly modelsInitialRequest = (page: { index: number; size: number }) => {
    return this.internalApi.getModels(this.jobId(), page).then(async (response) => {
      if (!response.ok) {
        throw new Error(await response.text());
      }
      const items = await response.json();
      return items;
    });
  };

  showModelsDialog() {
    this.jsonModelsDialog()?.nativeElement.showModal();
  }

  readonly getMeasurementsRequest = signal<RequestResult<any[]>>({ status: 'none' });

  getMeasurements() {
    this.internalApi
      .getMeasurements(this.jobId())
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(await response.text());
        }
        const measurements = await response.json();
        this.getMeasurementsRequest.set({ status: 'success', data: measurements });
      })
      .catch((error) => {
        this.getMeasurementsRequest.set({ status: 'error', message: error?.message || String(error) });
      });

    this.getMeasurementsRequest.set({ status: 'pending' });
    this.jsonMeasurementsDialog()?.nativeElement.showModal();
  }
}

export type RequestResult<TSuccessData> =
  | {
      status: 'none';
    }
  | {
      status: 'pending';
    }
  | { status: 'success'; data: TSuccessData }
  | { status: 'error'; message: string };
