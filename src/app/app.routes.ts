import { Routes } from '@angular/router';

import { authGuard } from './guards/auth.guard';
import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { ProductDetail } from './pages/product-detail/product-detail';
import { Profile } from './pages/profile/profile';

export const routes: Routes = [
  {
    path: '',
    component: Home,
    title: 'Vitrine Nova | Catálogo',
  },
  {
    path: 'produto/:id',
    component: ProductDetail,
    title: 'Vitrine Nova | Produto',
  },
  {
    path: 'login',
    component: Login,
    title: 'Vitrine Nova | Entrar',
  },
  {
    path: 'minha-conta',
    component: Profile,
    canActivate: [authGuard],
    title: 'Vitrine Nova | Minha conta',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
