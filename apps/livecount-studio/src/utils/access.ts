import { computed, signal } from '@angular/core';
import jwt_decode from 'jwt-decode';

export const tidAccessToken = signal(sessionStorage.getItem('accessToken'));

export const tidClaims = computed(() => {
  const token = tidAccessToken();
  if (!token) {
    return null;
  }
  const claims = jwt_decode<{ sub: string; exp: number }>(token);
  return claims;
});

export const userId = computed(() => tidClaims()?.sub);

export const tidAccessTokenExpirationDate = computed(() => {
  const claims = tidClaims();
  if (!claims) {
    return null;
  }
  return new Date(claims.exp * 1000);
});

export function setTidAccessToken(accessToken: string) {
  sessionStorage.setItem('accessToken', accessToken);
  tidAccessToken.set(accessToken);
}
