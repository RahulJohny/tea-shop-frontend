import { Component, OnInit, inject } from '@angular/core';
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

  selectedCategory: number = 0;


  // selectedCategory = 'All';

  ngOnInit(): void {
      this.getCategories();
    this.getProducts();
  }

    getCategories(): void {
    this.teaService.getCategories().subscribe({
      next: (response: any[]) => {
        this.categories = response;
      },
      error: (error) => {
        console.error('Category Error:', error);
      }
    });
  }

   getProducts(): void {
    this.teaService.getProducts().subscribe({
      next: (response: any[]) => {
        this.products = response;
      },
      error: (error) => {
        console.error('Product Error:', error);
      }
    });
  }

   get filteredProducts(): any[] {

    if (this.selectedCategory === 0) {
      return this.products;
    }

    return this.products.filter(
      item => Number(item.category_id) ===
              Number(this.selectedCategory)
    );
  }

  loadProducts() {
    this.teaService.getProducts().subscribe({
      next: data => this.products = data,
      error: error => console.error(error)
    });
  }

  
// onImageSelected(event: Event, productId: number): void {

//   const input = event.target as HTMLInputElement;

//   const file = input.files?.[0];

//   if (!file) {
//     return;
//   }

//   if (file.size > 5 * 1024 * 1024) {
//     alert('Image size should be less than 5 MB');
//     input.value = '';
//     return;
//   }

//   this.teaService.uploadProductImage(productId, file)
//     .subscribe({

//       next: (response) => {

//         const product = this.products.find(
//           item => item.id === productId
//         );

//         if (product) {
//           product.image_url = response.image_url;
//         }

//         alert('Image uploaded successfully');

//         input.value = '';
//       },

//       error: (error) => {

//         console.error(error);

//         alert(
//           error.error?.message || 'Image upload failed'
//         );

//         input.value = '';
//       }

//     });
// }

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