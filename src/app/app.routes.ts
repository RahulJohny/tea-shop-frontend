

import { Routes } from '@angular/router';

import { Menu } from './customer/menu/menu';
import { Login } from './login/login';
import { Dashboard } from './admin/dashboard/dashboard';
import { Products } from './admin/products/products';
import { Offers } from './admin/offers/offers';
 import { adminGuard } from './core/guards/admin-guard';
import { Register } from './admin/register/register';
import { QrCode } from './admin/qr-code/qr-code';
export const routes: Routes = [

  // Customer website
  {
    path: '',
    component: Menu
  },

  // Admin login
  {
    path: 'admin/login',
    component: Login
  },

  // Admin dashboard
  {
    path: 'admin/dashboard',
    component: Dashboard,
    canActivate: [adminGuard]
  },

  // Product management
  {
    path: 'admin/products',
    component: Products,
    canActivate: [adminGuard]
  },

  // Offer management
  {
    path: 'admin/offers',
    component: Offers,
    canActivate: [adminGuard]
  },
  {
    path: 'admin/register',
    component: Register,
    // canActivate: [adminGuard]  
  },

// {
//   path: 'admin/login',
//   component: Login
// },
{
  path: 'admin/qr-code',
  component: QrCode,
  canActivate: [adminGuard]
},

  {
    path: '**',
    redirectTo: ''
  }
];