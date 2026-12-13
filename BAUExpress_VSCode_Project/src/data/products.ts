import polo from "../assets/products/male polo.png";
import pe from "../assets/products/pe shirt.png";
import books from "../assets/products/books.jpg";
import bottoms from "../assets/products/slacks.png";
import femaleBlouse from "../assets/products/female-blouse.png";
import femaleskirt from "../assets/products/female-skirt.png";
import pePants from "../assets/products/pe-jogging-pants.png";
import type { Product } from "./types";

const sizes = (base: number, step: number, stock: number[]) =>
  ["XS", "S", "M", "L", "XL", "2XL"].map((size, i) => ({
    size,
    price: base + (i >= 4 ? step * (i - 3) : 0),
    stock: stock[i],
  }));

export const products: Product[] = [
  {
    id: "polo-m",
    name: "Official RTU Polo (Male)",
    category: "Uniform",
    image: polo,
    description:
      "White cotton-blend polo with embroidered RTU patch. Required for regular class days.",
    details: ["Cotton-polyester blend", "Embroidered RTU logo", "Regular fit"],
    variants: sizes(380, 40, [4, 18, 25, 20, 9, 0]),
    sold: 412,
  },
  {
    id: "blouse-f",
    name: "Official RTU Blouse (Female)",
    category: "Uniform",
    image: femaleBlouse,
    description: "White blouse with embroidered RTU patch. Pair with the official pleated skirt.",
    details: ["Cotton-polyester blend", "Embroidered RTU logo", "Slim fit"],
    variants: sizes(360, 40, [10, 22, 30, 14, 6, 3]),
    sold: 389,
  },
  {
    id: "slacks",
    name: "Navy Slacks (Male)",
    category: "Uniform",
    image: bottoms,
    description: "Navy blue slacks for the official uniform. Hemming is not included.",
    details: ["Polyester-rayon", "With belt loops", "Unhemmed"],
    variants: sizes(450, 50, [0, 12, 16, 15, 8, 4]),
    sold: 254,
  },
  {
    id: "skirt",
    name: "Navy Pleated Skirt (Female)",
    category: "Uniform",
    image: femaleskirt,
    description: "Knee-length navy pleated skirt for the official uniform.",
    details: ["Polyester-rayon", "Side zipper", "Knee length"],
    variants: sizes(420, 50, [6, 15, 20, 11, 5, 2]),
    sold: 231,
  },
  {
    id: "pe-shirt",
    name: "PE T-Shirt",
    category: "PE",
    image: pe,
    description: "Blue dri-fit shirt with gold trims. For PATHFit and other PE classes.",
    details: ["Dri-fit fabric", "Gold collar trim", "Unisex"],
    variants: sizes(320, 30, [8, 20, 34, 28, 12, 6]),
    sold: 530,
  },
  {
    id: "pe-pants",
    name: "PE Jogging Pants",
    category: "PE",
    image: pePants,
    description: "Blue jogging pants with gold side stripes. Partner of the PE T-Shirt.",
    details: ["Dri-fit fabric", "Garterized waist", "Unisex"],
    variants: sizes(380, 30, [5, 14, 22, 18, 7, 0]),
    sold: 301,
  },
  {
    id: "book-purcom",
    code: "GEC 104",
    name: "Purposive Communication (Module)",
    category: "Book",
    image: books,
    description: "Official course module for GE Purposive Communication. 1st semester.",
    details: ["Paperback, 186 pages", "GE course", "AY 2025-2026 edition"],
    variants: [{ size: "Standard", price: 250, stock: 40 }],
    sold: 198,
  },
  {
    id: "book-mmw",
    code: "GEC 103",
    name: "Mathematics in the Modern World",
    category: "Book",
    image: books,
    description: "Official textbook for GE Mathematics in the Modern World.",
    details: ["Paperback, 240 pages", "GE course", "AY 2025-2026 edition"],
    variants: [{ size: "Standard", price: 320, stock: 25 }],
    sold: 176,
  },
  {
    id: "book-rph",
    code: "GEC 102",
    name: "Readings in Philippine History",
    category: "Book",
    image: books,
    description: "Official module for GE Readings in Philippine History.",
    details: ["Paperback, 172 pages", "GE course", "AY 2025-2026 edition"],
    variants: [{ size: "Standard", price: 230, stock: 0 }],
    sold: 143,
  },
];

export const findProduct = (id: string) => products.find((p) => p.id === id)!;
