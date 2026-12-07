import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'accounts' },
  {
    path: 'accounts',
    title: 'Comptes | EBank',
    loadComponent: () => import('./accounts/accounts').then((m) => m.Accounts),
  },
  {
    path: 'customers',
    title: 'Clients | EBank',
    loadComponent: () => import('./customers/customers').then((m) => m.Customers),
  },
  {
    path: 'new-account',
    title: 'Nouveau compte | EBank',
    loadComponent: () => import('./new-account/new-account').then((m) => m.NewAccount),
  },
  {
    path: 'new-customer',
    title: 'Nouveau client | EBank',
    loadComponent: () => import('./new-customer/new-customer').then((m) => m.NewCustomer),
  },
  {
    path: 'bot',
    title: 'Chatbot | EBank',
    loadComponent: () => import('./bot/bot').then((m) => m.Bot),
  },
  { path: '**', redirectTo: 'accounts' },
];
