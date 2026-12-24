import { HttpClient } from "@angular/common/http";
import { computed, inject, Injectable, signal } from "@angular/core";
import { finalize, Observable, tap } from "rxjs";

export type Provider = "gemini" | "openai";
export type Role = "user" | "admin";
export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}
interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

@Injectable({ providedIn: "root" })
export class AuthService {
  private readonly http = inject(HttpClient);
  private refreshTimer?: ReturnType<typeof setTimeout>;
  readonly accessToken = signal("");
  readonly user = signal<AuthUser | null>(null);
  readonly isLoggedIn = computed(() => !!this.accessToken());
  readonly provider = signal<Provider>("gemini");

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(
        "/api/auth/login",
        { email, password },
        { withCredentials: true },
      )
      .pipe(tap((session) => this.acceptSession(session)));
  }

  register(
    email: string,
    password: string,
    name: string,
  ): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(
        "/api/auth/register",
        { email, password, name },
        { withCredentials: true },
      )
      .pipe(tap((session) => this.acceptSession(session)));
  }

  refresh(): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(
        "/api/auth/refresh",
        {},
        { withCredentials: true },
      )
      .pipe(tap((session) => this.acceptSession(session)));
  }

  logout(): Observable<{ ok: boolean }> {
    return this.http
      .post<{ ok: boolean }>(
        "/api/auth/logout",
        {},
        { withCredentials: true },
      )
      .pipe(finalize(() => this.clearSession()));
  }

  clearSession() {
    this.accessToken.set("");
    this.user.set(null);
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
    this.refreshTimer = undefined;
  }

  setProvider(value: Provider) {
    this.provider.set(value);
  }

  private acceptSession(session: AuthResponse) {
    this.accessToken.set(session.accessToken);
    this.user.set(session.user);
    this.scheduleRefresh();
  }

  private scheduleRefresh() {
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
    this.refreshTimer = setTimeout(() => {
      this.refresh().subscribe({
        error: () => this.clearSession(),
      });
    }, 9 * 60 * 1000);
  }
}
