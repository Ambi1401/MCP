import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Provider } from './auth.service';
@Injectable({ providedIn: 'root' })
export class AiService {
  private readonly http=inject(HttpClient);
  async chat(question: string, provider: Provider) { return firstValueFrom(this.http.post<{provider:Provider;answer:string}>('/api/chat',{question,provider})); }
}
