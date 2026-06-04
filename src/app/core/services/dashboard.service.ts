import { Injectable, computed, inject } from '@angular/core';
import { MediaService } from './media.service';
import { PostService } from './post.service';
import { ProductService } from './product.service';
import { TagService } from './tag.service';
import { UserService } from './user.service';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly products = inject(ProductService);
  private readonly posts = inject(PostService);
  private readonly tags = inject(TagService);
  private readonly media = inject(MediaService);
  private readonly users = inject(UserService);

  readonly stats = computed(() => {
    const productList = this.products.products();
    const postList = this.posts.posts();
    const userList = this.users.users();
    return {
      products: productList.length,
      activeProducts: productList.filter((p) => p.status === 'active').length,
      posts: postList.length,
      publishedPosts: postList.filter((p) => p.status === 'published').length,
      tags: this.tags.tags().length,
      media: this.media.media().length,
      users: userList.length,
      activeUsers: userList.filter((u) => u.active).length,
    };
  });

  readonly recentPosts = computed(() =>
    [...this.posts.posts()]
      .sort((a, b) => b.updated.localeCompare(a.updated))
      .slice(0, 5)
  );

  readonly recentProducts = computed(() =>
    [...this.products.products()]
      .sort((a, b) => b.updated.localeCompare(a.updated))
      .slice(0, 5)
  );
}
