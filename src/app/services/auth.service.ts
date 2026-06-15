import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { map, switchMap, tap } from 'rxjs';

import {
  AuthSession,
  LoginCredentials,
  LoginResponse,
  StoreUser,
} from '../models/store.models';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://fakestoreapi.com';
  private readonly storageKey = 'atividade-fakestore-session';

  private readonly sessionSignal = signal<AuthSession | null>(this.loadSession());

  readonly session = this.sessionSignal.asReadonly();
  readonly user = computed(() => this.sessionSignal()?.user ?? null);
  readonly isLoggedIn = computed(() => Boolean(this.sessionSignal()?.token));

  login(credentials: LoginCredentials) {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, credentials).pipe(
      switchMap((response) =>
        this.http.get<StoreUser[]>(`${this.apiUrl}/users`).pipe(
          map((users) => {
            const user = users.find((item) => item.username === credentials.username);

            if (!user) {
              throw new Error('Usuário autenticado, mas não encontrado na lista de clientes.');
            }

            return {
              token: response.token,
              user,
            };
          }),
        ),
      ),
      tap((session) => this.saveSession(session)),
    );
  }

  refreshUser() {
    const session = this.sessionSignal();

    if (!session) {
      throw new Error('Nenhum usuário autenticado.');
    }

    return this.http.get<StoreUser>(`${this.apiUrl}/users/${session.user.id}`).pipe(
      tap((user) =>
        this.saveSession({
          ...session,
          user,
        }),
      ),
    );
  }

  logout() {
    localStorage.removeItem(this.storageKey);
    this.sessionSignal.set(null);
  }

  private saveSession(session: AuthSession) {
    localStorage.setItem(this.storageKey, JSON.stringify(session));
    this.sessionSignal.set(session);
  }

  private loadSession(): AuthSession | null {
    const session = localStorage.getItem(this.storageKey);

    if (!session) {
      return null;
    }

    try {
      return JSON.parse(session) as AuthSession;
    } catch {
      localStorage.removeItem(this.storageKey);
      return null;
    }
  }
}
