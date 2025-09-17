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
import { LiveCountSignalrApi } from '../../utils/livecount-signalr.api';
import { Logger } from '../../utils/logger';
import {
  lcInternalApiUrl,
  lcInternalApiUrls,
  lcLegacyApiUrl,
  lcLegacyApiUrls,
  lcSignalrUrl,
  lcSignalrUrls,
  livecountUrl,
  livecountUrls,
  loginEnvironment,
  loginEnvironments,
} from '../../utils/studio-env';
import { JsonTableComponent } from '../json-table.component';
import { PaginatedRequestComponent } from '../paginated-request.component';

@Component({
  imports: [RouterModule, FormsModule, JsonTableComponent, PaginatedRequestComponent],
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

  readonly loginWithAccessTokenUrl = computed(() => {
    const accessToken = tidAccessToken() || '';
    return this.sanitizer.bypassSecurityTrustResourceUrl(`${livecountUrl()}/login?accesstoken=${accessToken}`);
  });

  readonly jobId = signal(localStorage.getItem('jobId') || '');

  readonly modelId = signal('');

  readonly logger = new Logger();

  readonly signalrApi = new LiveCountSignalrApi(this.logger);
  readonly legacyHttpApi = new LiveCountLegacyHttpApi();

  readonly internalApi = new LiveCountInternalApi();

  readonly jsonLegacyDrawingsDialog = viewChild<ElementRef<HTMLDialogElement>>('jsonLegacyDrawingsDialog');
  readonly jsonJobsDialog = viewChild<ElementRef<HTMLDialogElement>>('jsonJobsDialog');
  readonly jsonMeasurementsDialog = viewChild<ElementRef<HTMLDialogElement>>('jsonMeasurementsDialog');
  readonly jsonTakeoffItemsDialog = viewChild<ElementRef<HTMLDialogElement>>('jsonTakeoffItemsDialog');
  readonly jsonModelsDialog = viewChild<ElementRef<HTMLDialogElement>>('jsonModelsDialog');

  constructor(private sanitizer: DomSanitizer) {
    console.log('session exp date', tidAccessTokenExpirationDate());

    effect(() => {
      if (this.signalrApi.ready()) {
        untracked(() => this.setJobActive());
      }
    });
  }

  setLoginEnvironment() {
    localStorage.setItem('loginEnvironment', this.loginEnvironment());
    location.href = '/login';
  }

  clearJob() {
    this.jobId.set('');
    localStorage.removeItem('jobId');
    location.href = '/login';
  }

  setJobActive() {
    const jobId = this.jobId();
    if (!jobId) {
      return;
    }

    localStorage.setItem('jobId', this.jobId());
    this.signalrApi.sendSignalRMessage({
      action: 'setJobActive',
      actionParams: { id: this.jobId() },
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
