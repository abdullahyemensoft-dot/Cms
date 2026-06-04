import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { ProductsComponent } from './features/products/products.component';
import { PostsComponent } from './features/posts/posts.component';
import { TagsComponent } from './features/tags/tags.component';
import { MediaComponent } from './features/media/media.component';
import { UsersComponent } from './features/users/users.component';
import { SettingsComponent } from './features/settings/settings.component';
import { CarsPageComponent } from './features/cars/pages/cars-page/cars-page.component';

export const routes: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'products', component: ProductsComponent },
      { path: 'cars', component: CarsPageComponent },
      { path: 'posts', component: PostsComponent },
      { path: 'tags', component: TagsComponent },
      { path: 'media', component: MediaComponent },
      { path: 'users', component: UsersComponent },
      { path: 'settings', component: SettingsComponent },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
