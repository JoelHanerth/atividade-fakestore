import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';

import { Product } from '../../models/store.models';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-product-detail',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css',
})
export class ProductDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly productService = inject(ProductService);

  readonly product = signal<Product | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  constructor() {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const id = Number(params.get('id'));

          if (!id) {
            this.error.set('Produto inválido.');
            return of(null);
          }

          this.loading.set(true);
          return this.productService.getProductById(id).pipe(
            catchError(() => {
              this.error.set('Não foi possível encontrar esse produto.');
              return of(null);
            }),
          );
        }),
      )
      .subscribe((product) => {
        this.product.set(product);
        this.loading.set(false);
      });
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
