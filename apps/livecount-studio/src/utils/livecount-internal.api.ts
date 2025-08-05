import { tidAccessToken } from './access';
import { lcInternalJobsV1ApiUrl, lcInternalMeasurementsV1ApiUrl } from './studio-env';

export class LiveCountInternalApi {
  getJobs(page: { index: number; size: number }) {
    return fetch(`${lcInternalJobsV1ApiUrl()}?pageIndex=${page.index}&pageSize=${page.size}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tidAccessToken()}`,
      },
    });
  }

  getMeasurements(jobId: string) {
    return fetch(`${lcInternalMeasurementsV1ApiUrl()}?jobId=${jobId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tidAccessToken()}`,
      },
    });
  }
}
