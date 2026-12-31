/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { Routes } from '@angular/router';
import {
  authorTitleResolver,
  postTitleResolver,
  projectTitleResolver,
} from './core/page-title-strategy';
import { AboutPage } from './pages/about/about-page';
import { AuthorPage } from './pages/author/author-page';
import { BlogPage } from './pages/blog/blog-page';
import { HomePage } from './pages/home/home-page';
import { NotFoundPage } from './pages/not-found/not-found-page';
import { PlaceholderPage } from './pages/placeholder/placeholder-page';
import { PostPage } from './pages/post/post-page';
import { ProjectDetailPage } from './pages/project-detail/project-detail-page';
import { ProjectsPage } from './pages/projects/projects-page';
import { ResultsPage } from './pages/results/results-page';
import { StaffPage } from './pages/staff/staff-page';

// Paths intentionally keep Jekyll's ".html" suffixes so existing URLs keep working.
export const routes: Routes = [
  { path: '', component: HomePage, title: 'Home' },
  { path: 'results', component: ResultsPage, title: 'Job match results' },
  { path: 'pages/about.html', component: AboutPage, title: 'About' },
  { path: 'pages/blog.html', component: BlogPage, title: 'Blogs' },
  { path: 'pages/staff.html', component: StaffPage, title: 'Staff' },
  { path: 'pages/skills.html', component: PlaceholderPage, title: 'Skills' },
  { path: 'pages/projects.html', component: ProjectsPage, title: 'Projects' },
  { path: 'pages/experience.html', component: PlaceholderPage, title: 'Experience' },
  { path: 'pages/certifications.html', component: PlaceholderPage, title: 'Certifications' },
  { path: 'pages/education.html', component: PlaceholderPage, title: 'Education' },
  { path: 'projects/:file', component: ProjectDetailPage, title: projectTitleResolver },
  { path: 'authors/:file', component: AuthorPage, title: authorTitleResolver },
  { path: ':year/:month/:day/:file', component: PostPage, title: postTitleResolver },
  { path: '404', component: NotFoundPage, title: 'Page not found' },
  { path: '**', component: NotFoundPage, title: 'Page not found' },
];
