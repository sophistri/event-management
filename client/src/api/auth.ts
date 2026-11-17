import client from './client';
import type { LoginCredentials, SignupInput, User } from '../types/user';

export async function signup({email, username, password, name}: SignupInput){
  const { data } = await client.post<{user: User}>('/auth/signup', { email, username, password, name });
  return data.user;
}

// `identifier` can be either an email or a username — the server figures out which.
export async function login( {identifier, password}: LoginCredentials) {
  const { data } = await client.post<{user: User}>('/auth/login', { identifier, password });
  return data.user;
}

export async function logout(): Promise<void> {
  await client.post('/auth/logout');
}

export async function fetchMe(): Promise<User> {
  const { data } = await client.get('/auth/me');
  return data.user;
}
