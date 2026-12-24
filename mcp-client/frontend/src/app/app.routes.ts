import { Routes } from '@angular/router';
import { ChatPageComponent } from './features/chat/pages/chat-page.component';
import { AuthPageComponent } from './features/auth/pages/auth-page.component';
export const routes: Routes = [
  { path: '', component: AuthPageComponent, data: { mode: 'login' } },
  { path: 'auth', component: AuthPageComponent, data: { mode: 'login' } },
  {
    path: 'register',
    component: AuthPageComponent,
    data: { mode: 'register' },
  },
  { path: 'chat', component: ChatPageComponent },
  { path: '**', redirectTo: '' },
];
