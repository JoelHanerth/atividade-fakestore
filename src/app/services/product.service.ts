import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { Product } from '../models/store.models';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://fakestoreapi.com';

  getProducts() {
    return this.http.get<Product[]>(`${this.apiUrl}/products`);
  }

  getProductById(id: number) {
    return this.http.get<Product>(`${this.apiUrl}/products/${id}`);
  }

  getCategories() {
    return this.http.get<string[]>(`${this.apiUrl}/products/categories`);
  }
}
