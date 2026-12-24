import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import type { Provider } from "./auth.service";

@Injectable({ providedIn: "root" })
export class AiService {
  private readonly http = inject(HttpClient);

  chat(
    question: string,
    provider: Provider,
  ): Observable<{ provider: Provider; answer: string }> {
    return this.http.post<{ provider: Provider; answer: string }>("/api/chat", {
      question,
      provider,
    });
  }
}
