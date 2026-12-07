import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
 private auth = inject(Auth);
  private router = inject(Router);

  cards = [
    {
      title: 'Products',
      description: 'Manage your products, prices, categories and images.',
      icon: 'coffee',
      route: '/admin/products',
      theme: 'products',
      button: 'Manage Products',
      number: '01'
    },
    {
      title: 'Offers',
      description: 'Create daily discounts, special deals and combo offers.',
      icon: 'local_offer',
      route: '/admin/offers',
      theme: 'offers',
      button: 'Manage Offers',
      number: '02'
    },
    {
      title: 'Menu List',
      description: 'Explore the digital menu displayed to your customers.',
      icon: 'restaurant_menu',
      route: '/',
      theme: 'menu',
      button: 'View Menu',
      number: '03'
    }
  ];

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/admin/login']);
  }

}
