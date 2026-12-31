/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import {
  provideRouter,
  TitleStrategy,
  withComponentInputBinding,
  withInMemoryScrolling,
} from '@angular/router';
import { PageTitleStrategy } from './core/page-title-strategy';
import { routes } from './app.routes';
import { environment } from '../environments/environment';
import { mockJdInterceptor } from './shared/jd-matcher/jd-mock.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
    ),
    provideClientHydration(withEventReplay()),
    provideHttpClient(
      withFetch(),
      withInterceptors(environment.useMockJdMatcher ? [mockJdInterceptor] : []),
    ),
    { provide: TitleStrategy, useClass: PageTitleStrategy },
  ],
};
