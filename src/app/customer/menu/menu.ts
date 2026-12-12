import { Component, OnInit, inject,  ChangeDetectorRef
 } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Tea } from '../../services/tea'
import { Offers } from './../offers/offers';


@Component({
   selector: 'app-menu',
  standalone: true,
  imports: [CommonModule,Offers],
  templateUrl: './menu.html',
  styleUrl: './menu.scss'
})
export class Menu {
 private teaService = inject(Tea);

 categories: any[] = [];
  products: any[] = [];
  private cdr = inject(ChangeDetectorRef);

  selectedCategory: number = 0;


  // selectedCategory = 'All';

  ngOnInit(): void {

    this.selectedCategory = 0;

    this.getCategories();
    this.getProducts();

  }

    // Load Categories
  getCategories(): void {

    this.teaService.getCategories().subscribe({

      next: (response: any[]) => {

        this.categories = response || [];

        this.cdr.detectChanges();

      },

      error: (error) => {

        console.error('Category Error:', error);

      }

    });

  }

  getProducts(): void {

    this.teaService.getProducts().subscribe({

      next: (response: any[]) => {

        this.products = response || [];

        this.cdr.detectChanges();

      },

      error: (error) => {

        console.error('Product Error:', error);

      }

    });

  }
 selectCategory(categoryId: number): void {

    this.selectedCategory = Number(categoryId);

  }

   get filteredProducts(): any[] {

    // Show all products by default
    if (this.selectedCategory === 0) {

      return this.products;

    }

    return this.products.filter(
      item =>
        Number(item.category_id) ===
        Number(this.selectedCategory)
    );

  }

   loadProducts(): void {

    this.getProducts();

  }

  // Get Product Image
  getImageUrl(imageUrl: string): string {

    return this.teaService.getImageUrl(imageUrl);

  }




  // get filteredProducts() {
  //   if (this.selectedCategory === 'All') {
  //     return this.products;
  //   }

  //   return this.products.filter(
  //     item => item.category_name === this.selectedCategory
  //   );
  // }
}