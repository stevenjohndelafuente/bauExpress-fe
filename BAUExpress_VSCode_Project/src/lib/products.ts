
import { apiRequest } from "./api";
import {
  products as localProducts,
  type Product,
  type Category,
} from "../data";

type BackendProduct = {
  id: string;
  name: string;
  category: "UNIFORM" | "PE" | "BOOK";
  description: string | null;
  code: string | null;
  imageUrl: string | null;
  isAvailable: boolean;
  variants: {
    id: string;
    productId: string;
    size: string | null;
    price: number;
    stock: number;
  }[];
};

type ProductsResponse = {
  success: boolean;
  count: number;
  data: {
    products: BackendProduct[];
  };
};

function convertProduct(product: BackendProduct): Product {
  // Use the existing frontend catalog to preserve images and
  // information that is not yet stored in the backend.
  const localProduct = localProducts.find(
    (item) => item.id === product.id
  );

  const categoryMap: Record<BackendProduct["category"], Category> = {
    UNIFORM: "Uniform",
    PE: "PE",
    BOOK: "Book",
  };

  return {
    id: product.id,
    name: product.name,
    category: categoryMap[product.category],
    image: product.imageUrl || localProduct?.image || "",
    description: product.description || localProduct?.description || "",
    details: localProduct?.details || [],
    code: product.code || undefined,
    sold: localProduct?.sold || 0,
    isNew: localProduct?.isNew,
    variants: product.variants.map((variant) => ({
      size: variant.size || "Standard",
      price: Number(variant.price),
      stock: variant.stock,
    })),
  };
}

export async function fetchProducts(): Promise<Product[]> {
  const response = await apiRequest<ProductsResponse>("/products");

  return response.data.products.map(convertProduct);
}
