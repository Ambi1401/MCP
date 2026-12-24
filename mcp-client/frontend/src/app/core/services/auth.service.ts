import { Injectable, signal } from "@angular/core";
export type Provider = "gemini" | "openai";
@Injectable({ providedIn: "root" })
export class AuthService {
  readonly apiKey = signal("");
  readonly provider = signal<Provider>("gemini");
  setApiKey(value: string) {
    this.apiKey.set(value);
  }
  setProvider(value: Provider) {
    this.provider.set(value);
  }
}
