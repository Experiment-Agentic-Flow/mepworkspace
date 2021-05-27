export interface SessionResponse {
  accessToken: string;
  /** jwt */
  token: string;
  /** @example "2021-04-27T20:38:07Z" */
  expires: string;
}
