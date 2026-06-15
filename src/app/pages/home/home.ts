import { CurrencyPipe, NgClass } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of } from 'rxjs';

import { Product } from '../../models/store.models';
import { AuthService } from '../../services/auth.service';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-home',
  imports: [CurrencyPipe, NgClass, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly authService = inject(AuthService);
  private readonly productService = inject(ProductService);

  readonly products = signal<Product[]>([]);
  readonly categories = signal<string[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly selectedCategory = signal('all');
  readonly searchTerm = signal('');

  readonly filteredProducts = computed(() => {
    const category = this.selectedCategory();
    const term = this.searchTerm().trim().toLowerCase();

    return this.products().filter((product) => {
      const matchesCategory = category === 'all' || product.category === category;
      const matchesTerm =
        !term ||
        product.title.toLowerCase().includes(term) ||
        product.category.toLowerCase().includes(term);

      return matchesCategory && matchesTerm;
    });
  });

  readonly featuredProducts = computed(() =>
    [...this.products()].sort((a, b) => b.rating.rate - a.rating.rate).slice(0, 3),
  );

  constructor() {
    forkJoin({
      products: this.productService.getProducts(),
      categories: this.productService.getCategories(),
    })
      .pipe(
        map(({ products, categories }) => ({ products, categories })),
        catchError(() => {
          this.error.set('Não foi possível carregar os produtos. Tente novamente mais tarde.');
          return of({ products: [], categories: [] });
        }),
      )
      .subscribe(({ products, categories }) => {
        this.products.set(products);
        this.categories.set(categories);
        this.loading.set(false);
      });
  }

  selectCategory(category: string) {
    this.selectedCategory.set(category);
  }

  updateSearch(event: Event) {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  categoryLabel(category: string) {
    const labels: Record<string, string> = {
      electronics: 'Eletrônicos',
      jewelery: 'Joias',
      "men's clothing": 'Moda masculina',
      "women's clothing": 'Moda feminina',
    };

    return labels[category] ?? category;
  }
}
