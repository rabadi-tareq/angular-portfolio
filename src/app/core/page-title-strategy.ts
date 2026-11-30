/*
 * Copyright 2025 JamilWare Technologies
 * SPDX-License-Identifier: gpl-3.0
 */
import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import {
  ActivatedRouteSnapshot,
  ResolveFn,
  RouterStateSnapshot,
  TitleStrategy,
} from '@angular/router';
import { ContentStore } from '../content/content-store';

const NOT_FOUND_TITLE = 'Page not found';

export const projectTitleResolver: ResolveFn<string> = (route: ActivatedRouteSnapshot) =>
  inject(ContentStore).projectByFile(route.paramMap.get('file') ?? '')?.title ?? NOT_FOUND_TITLE;

export const authorTitleResolver: ResolveFn<string> = (route: ActivatedRouteSnapshot) =>
  inject(ContentStore).authorByFile(route.paramMap.get('file') ?? '')?.name ?? NOT_FOUND_TITLE;

export const postTitleResolver: ResolveFn<string> = (route: ActivatedRouteSnapshot) => {
  const { year, month, day, file } = Object.fromEntries(
    ['year', 'month', 'day', 'file'].map((key) => [key, route.paramMap.get(key) ?? '']),
  );
  return (
    inject(ContentStore).postByUrl(`/${year}/${month}/${day}/${file}`)?.title ?? NOT_FOUND_TITLE
  );
};

/** Produces "Tareq Rabadi - {page title}", matching the Jekyll default layout. */
@Injectable({ providedIn: 'root' })
export class PageTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const pageTitle = this.buildTitle(snapshot);
    this.title.setTitle(pageTitle ? `Tareq Rabadi - ${pageTitle}` : 'Tareq Rabadi');
  }
}
