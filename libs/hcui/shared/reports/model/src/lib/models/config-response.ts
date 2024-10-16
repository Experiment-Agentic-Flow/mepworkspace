export interface ConfigResponse {
  id: string;
  embedUrl: string;
  embedToken: EmbedToken;
}

export interface EmbedToken {
  tokenId: string;
  token: string;
  expiration: string;
}
