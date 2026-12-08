import {
  Component,
  inject,
  OnInit,
  signal,
  computed
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Tea } from '../../services/tea';
import { FormsModule } from '@angular/forms';
@Component({
  selector: 'app-products',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './products.html',
  styleUrl: './products.scss',
})
export class Products implements OnInit{
   private teaService = inject(Tea);
pageSize = 5;
editProductName = '';

editProductPrice: number | null = null;
currentPage = signal<number>(1);
showEditModal = signal<boolean>(false);

showStatusModal = signal<boolean>(false);

selectedProduct = signal<any>(null);

// editProductName = '';

selectedStatus = 1;

savingProduct = signal<boolean>(false);

modalError = signal<string>('');
totalPages = computed(() => {
  return Math.max(
    1,
    Math.ceil(
      this.filteredProducts().length / this.pageSize
    )
  );
});
paginatedProducts = computed(() => {

  const startIndex =
    (this.currentPage() - 1) * this.pageSize;

  const endIndex = startIndex + this.pageSize;

  return this.filteredProducts().slice(
    startIndex,
    endIndex
  );

});

pageNumbers = computed(() => {

  return Array.from(
    { length: this.totalPages() },
    (_, index) => index + 1
  );

});

startRecord = computed(() => {

  if (this.filteredProducts().length === 0) {
    return 0;
  }

  return (this.currentPage() - 1)
    * this.pageSize + 1;

});

// Showing end record

endRecord = computed(() => {

  return Math.min(
    this.currentPage() * this.pageSize,
    this.filteredProducts().length
  );

});

// Add Category Popup

showCategoryModal = signal<boolean>(false);

categoryName = '';

savingCategory = signal<boolean>(false);

categoryModalError = signal<string>('');


  products = signal<any[]>([]);
  categories = signal<any[]>([]);

  selectedCategory = signal<number>(0);
  searchText = signal<string>('');

  loading = signal<boolean>(true);
  categoriesLoading = signal<boolean>(true);

  uploadingId = signal<number | null>(null);

  errorMessage = signal<string>('');
  categoryError = signal<string>('');
  uploadMessage = signal<string>('');
  uploadError = signal<boolean>(false);


  // Add Product Popup

showAddProductModal = signal<boolean>(false);

savingNewProduct = signal<boolean>(false);

addProductError = signal<string>('');

newProductFile: File | null = null;

newProductImagePreview = signal<string>('');

newProduct = {
  category_id: 0,
  name: '',
  description: '',
  price: null as number | null,
  is_available: true
};


showRemoveCategoryModal = signal<boolean>(false);

selectedRemoveCategory = signal<any>(null);

removingCategory = signal<boolean>(false);

removeCategoryError = signal<string>('');

  ngOnInit() {

    this.getCategories();
    this.getProducts();

  }

  // Load all products

 getProducts() {

  this.loading.set(true);

  this.errorMessage.set('');

  this.teaService.getAdminProducts().subscribe({

    next: (response: any[]) => {

      this.products.set(response);

      this.currentPage.set(1);

      this.loading.set(false);

    },

    error: (error) => {

      console.error(error);

      this.errorMessage.set(
        'Unable to load products'
      );

      this.loading.set(false);

    }

  });

}

openEditModal(product: any) {

  this.selectedProduct.set(product);

  this.editProductName = product.name;
  this.editProductPrice=product.price

  

  this.modalError.set('');

  this.showEditModal.set(true);

}


saveProductName() {

  const product = this.selectedProduct();

  const name = this.editProductName.trim();

  const price = Number(this.editProductPrice);

  if (!product || this.savingProduct()) {
    return;
  }

  // Validate product name

  if (!name || name.length > 150) {

    this.modalError.set(
      'Please enter a valid product name'
    );

    return;

  }

  // Validate product price

  if (
    !Number.isFinite(price) ||
    price <= 0 ||
    price > 99999999.99
  ) {

    this.modalError.set(
      'Please enter a valid product price'
    );

    return;

  }

  this.modalError.set('');

  this.savingProduct.set(true);

  this.teaService.updateProductName(
    product.id,
    name,
    price
  ).subscribe({

    next: (response) => {

      this.products.update(items =>
        items.map(item =>
          item.id === product.id
            ? {
                ...item,
                name: response.name,
                price: response.price
              }
            : item
        )
      );

      this.currentPage.set(1);

      this.savingProduct.set(false);

      this.uploadError.set(false);

      this.uploadMessage.set(
        response.message || 'Product updated successfully'
      );

      this.closeProductModal();

    },

    error: (error) => {

      this.savingProduct.set(false);

      this.modalError.set(
        error.error?.message ||
        'Unable to update product'
      );

    }

  });

}

openStatusModal(product: any) {

  this.selectedProduct.set(product);

  this.selectedStatus =
    Number(product.is_available) === 1 ? 1 : 0;

  this.modalError.set('');

  this.showStatusModal.set(true);

}

saveProductStatus() {

  const product = this.selectedProduct();

  if (!product || this.savingProduct()) {
    return;
  }

  this.savingProduct.set(true);

  this.modalError.set('');

  this.teaService.updateProductStatus(
    product.id,
    this.selectedStatus
  ).subscribe({

    next: (response) => {

      this.products.update(items =>
        items.map(item =>
          item.id === product.id
            ? {
                ...item,
                is_available: response.is_available
              }
            : item
        )
      );

      this.savingProduct.set(false);

      this.uploadError.set(false);

      this.uploadMessage.set(
        response.message
      );

      this.closeProductModal();

    },

    error: (error) => {

      this.savingProduct.set(false);

      this.modalError.set(
        error.error?.message ||
        'Unable to update status'
      );

    }

  });

}

closeProductModal() {

  if (this.savingProduct()) {
    return;
  }

  this.showEditModal.set(false);

  this.showStatusModal.set(false);

  this.selectedProduct.set(null);

  this.editProductName = '';

  this.editProductPrice = null;

  this.selectedStatus = 1;

  this.modalError.set('');

}

  // Load categories

  getCategories() {

    this.categoriesLoading.set(true);
    this.categoryError.set('');

    this.teaService.getCategories().subscribe({

      next: (response: any[]) => {

        this.categories.set(response);
        this.categoriesLoading.set(false);

      },

      error: (error) => {

        console.error('Category Error:', error);
        this.categoryError.set('Unable to load categories');
        this.categoriesLoading.set(false);

      }

    });

  }

  // Select category

  selectCategory(categoryId: number) {

    this.selectedCategory.set(Number(categoryId));

  }

  // Search products

  onSearch(event: Event) {

    const input = event.target as HTMLInputElement;

    this.searchText.set(input.value);

  }

  // Filter products by category and search

  filteredProducts = computed(() => {

    const categoryId = this.selectedCategory();

    const search = this.searchText()
      .trim()
      .toLowerCase();

    return this.products().filter(item => {

      const categoryMatch =
        categoryId === 0 ||
        Number(item.category_id) === categoryId;

      const searchMatch =
        String(item.name || '')
          .toLowerCase()
          .includes(search);

      return categoryMatch && searchMatch;

    });

  });

  // Total products count

  totalProducts = computed(() => {

    return this.products().length;

  });

  // Selected category name

  selectedCategoryName = computed(() => {

    if (this.selectedCategory() === 0) {
      return 'All Items';
    }

    const category = this.categories().find(
      item => Number(item.id) === this.selectedCategory()
    );

    return category?.name || 'Products';

  });

  // Get category name

  getCategoryName(categoryId: number): string {

    const category = this.categories().find(
      item => Number(item.id) === Number(categoryId)
    );

    return category?.name || '-';

  }

  // Count products by category

  getCategoryCount(categoryId: number): number {

    return this.products().filter(
      item => Number(item.category_id) === Number(categoryId)
    ).length;

  }

  // Upload product image

  onImageSelected(event: Event, productId: number) {

    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file || this.uploadingId() !== null) {
      return;
    }

    this.uploadMessage.set('');
    this.uploadError.set(false);

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {

      this.uploadError.set(true);
      this.uploadMessage.set(
        'Please select a JPG, PNG or WEBP image'
      );

      input.value = '';
      return;

    }

    if (file.size > 5 * 1024 * 1024) {

      this.uploadError.set(true);
      this.uploadMessage.set(
        'Image size should not exceed 5 MB'
      );

      input.value = '';
      return;

    }

    this.uploadingId.set(productId);

    this.teaService.uploadProductImage(productId, file)
      .subscribe({

        next: (response) => {

          this.products.update(items =>
            items.map(item =>
              Number(item.id) === Number(productId)
                ? {
                    ...item,
                    image_url: response.image_url
                  }
                : item
            )
          );

          this.uploadMessage.set(
            'Image uploaded successfully'
          );

          this.uploadingId.set(null);

          input.value = '';

        },

        error: (error) => {

          console.error(error);

          this.uploadError.set(true);

          this.uploadMessage.set(
            error.error?.message || 'Image upload failed'
          );

          this.uploadingId.set(null);

          input.value = '';

        }

      });

  }

  // Get product image URL

  getImageUrl(imageUrl: string): string {

    return this.teaService.getImageUrl(imageUrl);

  }

  // Reset filters

  resetFilters() {

    this.selectedCategory.set(0);
    this.searchText.set('');

  }
  previousPage() {

  if (this.currentPage() > 1) {
    this.currentPage.update(page => page - 1);
  }

}

// Next page

nextPage() {

  if (this.currentPage() < this.totalPages()) {
    this.currentPage.update(page => page + 1);
  }

}

// Select page number

goToPage(page: number) {

  if (page >= 1 && page <= this.totalPages()) {
    this.currentPage.set(page);
  }

}



// Showing start record

openCategoryModal() {

  this.categoryName = '';

  this.categoryModalError.set('');

  this.showCategoryModal.set(true);

}
closeCategoryModal() {

  if (this.savingCategory()) {
    return;
  }

  this.showCategoryModal.set(false);

  this.categoryName = '';

  this.categoryModalError.set('');

}
saveCategory() {

  const name = this.categoryName.trim();

  if (this.savingCategory()) {
    return;
  }

  if (!name || name.length > 100) {

    this.categoryModalError.set(
      'Please enter a valid category name'
    );

    return;

  }

  const exists = this.categories().some(
    item =>
      item.name.trim().toLowerCase() ===
      name.toLowerCase()
  );

  if (exists) {

    this.categoryModalError.set(
      'Category already exists'
    );

    return;

  }

  this.savingCategory.set(true);

  this.categoryModalError.set('');

  this.teaService.addCategory(name).subscribe({

    next: (response) => {

      // Update category list immediately

      this.categories.update(items => [
        ...items,
        response.category
      ]);

      this.savingCategory.set(false);

      this.uploadError.set(false);

      this.uploadMessage.set(
        response.message ||
        'Category added successfully'
      );

      this.closeCategoryModal();

    },

    error: (error) => {

      this.savingCategory.set(false);

      this.categoryModalError.set(
        error.error?.message ||
        'Unable to add category'
      );

    }

  });

}


openAddProductModal() {

  this.newProduct = {
    category_id: this.selectedCategory(),
    name: '',
    description: '',
    price: null,
    is_available: true
  };

  this.newProductFile = null;

  this.newProductImagePreview.set('');

  this.addProductError.set('');

  this.showAddProductModal.set(true);

}
closeAddProductModal() {

  if (this.savingNewProduct()) {
    return;
  }

  this.showAddProductModal.set(false);

  this.newProductFile = null;

  this.newProductImagePreview.set('');

  this.addProductError.set('');

}
onNewProductImageSelected(event: Event) {

  const input = event.target as HTMLInputElement;

  const file = input.files?.[0];

  if (!file) {
    return;
  }

  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp'
  ];

  if (!allowedTypes.includes(file.type)) {

    this.addProductError.set(
      'Please select JPG, PNG or WEBP image'
    );

    input.value = '';

    return;

  }

  if (file.size > 5 * 1024 * 1024) {

    this.addProductError.set(
      'Image size should not exceed 5 MB'
    );

    input.value = '';

    return;

  }

  this.addProductError.set('');

  this.newProductFile = file;

  const reader = new FileReader();

  reader.onload = () => {

    if (this.newProductFile === file) {

      this.newProductImagePreview.set(
        reader.result as string
      );

    }

  };

  reader.readAsDataURL(file);

}
removeNewProductImage() {

  this.newProductFile = null;

  this.newProductImagePreview.set('');

}
saveNewProduct() {

  if (this.savingNewProduct()) {
    return;
  }

  const categoryId = Number(
    this.newProduct.category_id
  );

  const name = this.newProduct.name.trim();

  const price = Number(this.newProduct.price);

  // Category validation

  if (
    !this.categories().some(
      item => Number(item.id) === categoryId
    )
  ) {

    this.addProductError.set(
      'Please select a category'
    );

    return;

  }

  // Product name validation

  if (!name || name.length > 150) {

    this.addProductError.set(
      'Please enter a valid product name'
    );

    return;

  }

  // Price validation

  if (
    !Number.isFinite(price) ||
    price <= 0 ||
    price > 99999999.99
  ) {

    this.addProductError.set(
      'Please enter a valid product price'
    );

    return;

  }

  this.savingNewProduct.set(true);

  this.addProductError.set('');

  const data = {
    category_id: categoryId,
    name: name,
    description: this.newProduct.description.trim(),
    price: price,
    is_available: this.newProduct.is_available ? 1 : 0
  };

  this.teaService.addProduct(data).subscribe({

    next: (response) => {

      const product = response.product;

      // Upload image if selected

      if (this.newProductFile) {

        this.teaService.uploadProductImage(
          product.id,
          this.newProductFile
        ).subscribe({

          next: (imageResponse) => {

            product.image_url =
              imageResponse.image_url;

            this.completeProductSave(product);

          },

          error: (error) => {

            console.error(error);

            this.completeProductSave(
              product,
              'Product added, but image upload failed. Please upload the image from the table.'
            );

          }

        });

      } else {

        this.completeProductSave(product);

      }

    },

    error: (error) => {

      this.savingNewProduct.set(false);

      this.addProductError.set(
        error.error?.message ||
        'Unable to add product'
      );

    }

  });

}

completeProductSave(
  product: any,
  warning?: string
) {

  // Add new product to the top of the table

  this.products.update(items => [
    product,
    ...items
  ]);

  // Select the newly added product category

  this.selectedCategory.set(
    Number(product.category_id)
  );

  // Reset search and pagination

  this.searchText.set('');

  this.currentPage.set(1);

  this.savingNewProduct.set(false);

  this.uploadError.set(!!warning);

  this.uploadMessage.set(
    warning || 'Product added successfully'
  );

  this.closeAddProductModal();

}

openRemoveCategoryModal(event: Event, category: any) {

  event.stopPropagation();

  this.selectedRemoveCategory.set(category);

  this.removeCategoryError.set('');

  this.showRemoveCategoryModal.set(true);

}
getRemoveCategoryProductCount(): number {

  const category = this.selectedRemoveCategory();

  if (!category) {
    return 0;
  }

  return this.products().filter(
    item =>
      Number(item.category_id) === Number(category.id)
  ).length;

}

confirmRemoveCategory(): void {

  const category = this.selectedRemoveCategory();

  if (!category || this.removingCategory()) {
    return;
  }

  this.removingCategory.set(true);

  this.removeCategoryError.set('');

  this.teaService.updateCategoryStatus(
    category.id,
    0
  ).subscribe({

    next: (response) => {

      // Remove category from UI

      this.categories.update(items =>
        items.filter(
          item => Number(item.id) !== Number(category.id)
        )
      );

      // Reset selected category

      if (
        Number(this.selectedCategory()) ===
        Number(category.id)
      ) {

        this.selectedCategory.set(0);

      }

      // Reset pagination

      this.currentPage.set(1);

      this.removingCategory.set(false);

      // Success message

      this.uploadError.set(false);

      this.uploadMessage.set(
        response.message ||
        'Category removed successfully'
      );

      this.closeRemoveCategoryModal();

    },

    error: (error) => {

      this.removingCategory.set(false);

      this.removeCategoryError.set(
        error.error?.message ||
        'Unable to remove category'
      );

    }

  });

}

closeRemoveCategoryModal(): void {

  if (this.removingCategory()) {
    return;
  }

  this.showRemoveCategoryModal.set(false);

  this.selectedRemoveCategory.set(null);

  this.removeCategoryError.set('');

}
getCategoryProductCount(categoryId: number): number {

  return this.products().filter(
    item =>
      Number(item.category_id) === Number(categoryId)
  ).length;

}


}