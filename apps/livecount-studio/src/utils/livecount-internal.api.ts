import { tidAccessToken } from './access';
import { lcInternalApiUrl } from './studio-env';

export class LiveCountInternalApi {
  getJobs(page: { index: number; size: number }) {
    return fetch(`${lcInternalApiUrl()}/v1/jobs?pageIndex=${page.index}&pageSize=${page.size}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tidAccessToken()}`,
      },
    });
  }

  getModels(jobId: string, page: { index: number; size: number }) {
    return fetch(`${lcInternalApiUrl()}/v1/models?jobId=${jobId}&pageIndex=${page.index}&pageSize=${page.size}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tidAccessToken()}`,
      },
    });
  }

  getMeasurements(jobId: string) {
    return fetch(`${lcInternalApiUrl()}/v1/measurements?jobId=${jobId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tidAccessToken()}`,
      },
    });
  }

  getTakeoffItems(jobId: string, modelId: string, page: { index: number; size: number }) {
    return fetch(
      `${lcInternalApiUrl()}/v1/takeoff-items?jobId=${jobId}&modelId=${modelId}&pageIndex=${page.index}&pageSize=${page.size}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tidAccessToken()}`,
        },
      }
    );
  }
}
