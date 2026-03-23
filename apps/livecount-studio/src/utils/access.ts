import { computed, signal } from '@angular/core';
import jwt_decode from 'jwt-decode';

export const tidAccessToken = signal(sessionStorage.getItem('accessToken'));
export const tidIdToken = signal(sessionStorage.getItem('idToken'));
export const mepSessionToken = signal(sessionStorage.getItem('mepSessionToken'));

export const tidClaims = computed(() => {
  const token = tidAccessToken();
  if (!token) {
    return null;
  }
  const claims = jwt_decode<{ sub: string; exp: number }>(token);
  return claims;
});

export const mepClaims = computed(() => {
  const token = mepSessionToken();
  if (!token) {
    return null;
  }
  const claims = jwt_decode<{ role: string[] }>(token);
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

export function setTidIdToken(idToken: string) {
  sessionStorage.setItem('idToken', idToken);
  tidIdToken.set(idToken);
}

export function setMepSessionToken(token: string) {
  sessionStorage.setItem('mepSessionToken', token);
  mepSessionToken.set(token);
}
