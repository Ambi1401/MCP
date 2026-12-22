import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
export const apiKeyInterceptor: HttpInterceptorFn=(request,next)=>{ const key=inject(AuthService).apiKey(); return next(key ? request.clone({setHeaders:{'x-api-key':key}}) : request); };
