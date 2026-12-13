import stampedSlip from "../assets/demo/stamped-slip.jpg";
import { findProduct } from "./products";
import type { Order, OrderItem, User } from "./types";

export const demoUser: User = {
  studentNo: "2023-104512",
  firstName: "Juan",
  middleName: "Santos",
  lastName: "Dela Cruz",
  campus: "Mandaluyong",
  college: "Institute of Computer Studies (ICS)",
  program: "—",
};

const students: Record<string, User> = {
  maria: {
    studentNo: "2024-201337",
    firstName: "Maria Clara",
    middleName: "Lopez",
    lastName: "Reyes",
    campus: "Pasig",
    college: "College of Business, Entrepreneurship and Accountancy (CBEA)",
    program: "Accountancy",
  },
  paolo: {
    studentNo: "2022-118920",
    firstName: "Paolo",
    middleName: "",
    lastName: "Garcia",
    campus: "Mandaluyong",
    college: "College of Engineering (CEng)",
    program: "Computer Engineering",
  },
  andrea: {
    studentNo: "2024-305511",
    firstName: "Andrea Mae",
    middleName: "Cruz",
    lastName: "Santos",
    campus: "Mandaluyong",
    college: "College of Arts and Sciences (CAS)",
    program: "Psychology",
  },
  kevin: {
    studentNo: "2023-110045",
    firstName: "Kevin",
    middleName: "Tan",
    lastName: "Lim",
    campus: "Pasig",
    college: "Institute of Architecture (IArch)",
    program: "—",
  },
  bea: {
    studentNo: "2025-400218",
    firstName: "Bea",
    middleName: "Ramos",
    lastName: "Villanueva",
    campus: "Mandaluyong",
    college: "College of Education (CEd)",
    program: "Secondary Education",
  },
};

const daysAgo = (n: number, hour = 9, min = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, min, 0, 0);
  return d.toISOString();
};

const line = (productId: string, size: string, qty = 1): OrderItem => {
  const p = findProduct(productId);
  const v = p.variants.find((x) => x.size === size)!;
  return { productId, code: p.code, name: p.name, size, qty, price: v.price, image: p.image };
};

const idFor = (iso: string, n: number) => {
  const d = new Date(iso);
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `BAO-${ymd}-${String(n).padStart(4, "0")}`;
};

const mk = (
  n: number,
  created: string,
  student: User,
  o: Omit<Order, "id" | "createdAt" | "student">,
): Order => ({
  id: idFor(created, n),
  createdAt: created,
  student,
  ...o,
});

export const seedOrders: Order[] = [
  mk(1188, daysAgo(0, 8, 42), students.maria, {
    status: "verifying",
    items: [line("blouse-f", "M"), line("skirt", "M")],
    slipImage: stampedSlip,
    uploadedAt: daysAgo(0, 10, 15),
  }),
  mk(1190, daysAgo(0, 9, 5), students.andrea, {
    status: "to_pay",
    items: [line("pe-shirt", "S"), line("pe-pants", "S")],
  }),
  mk(1174, daysAgo(1, 13, 20), students.paolo, {
    status: "verifying",
    items: [line("book-mmw", "Standard"), line("polo-m", "L")],
    slipImage: stampedSlip,
    uploadedAt: daysAgo(0, 7, 58),
  }),
  mk(1169, daysAgo(1, 10, 2), demoUser, {
    status: "verifying",
    items: [line("polo-m", "M", 2)],
    slipImage: stampedSlip,
    uploadedAt: daysAgo(1, 15, 30),
  }),
  mk(1166, daysAgo(1, 9, 11), students.andrea, {
    status: "to_claim",
    items: [line("book-purcom", "Standard")],
    slipImage: stampedSlip,
    orNo: "OR-0048213",
    verifiedAt: daysAgo(0, 9, 30),
  }),
  mk(1151, daysAgo(2, 14, 45), students.kevin, {
    status: "to_claim",
    items: [line("slacks", "L"), line("polo-m", "L")],
    slipImage: stampedSlip,
    orNo: "OR-0048190",
    verifiedAt: daysAgo(1, 11, 0),
  }),
  mk(1123, daysAgo(4, 11, 30), students.bea, {
    status: "to_pay",
    items: [line("blouse-f", "S"), line("skirt", "S")],
  }),
  mk(1140, daysAgo(3, 8, 15), students.paolo, {
    status: "claimed",
    items: [line("pe-shirt", "L")],
    slipImage: stampedSlip,
    orNo: "OR-0048122",
    verifiedAt: daysAgo(1, 10, 0),
    claimedAt: daysAgo(0, 10, 40),
  }),
  mk(1102, daysAgo(6, 15, 10), students.maria, {
    status: "claimed",
    items: [line("book-purcom", "Standard"), line("book-mmw", "Standard")],
    slipImage: stampedSlip,
    orNo: "OR-0047977",
    verifiedAt: daysAgo(5, 9, 0),
    claimedAt: daysAgo(4, 14, 0),
  }),
  mk(231, daysAgo(20, 9, 12), demoUser, {
    status: "claimed",
    items: [line("pe-shirt", "M"), line("pe-pants", "M")],
    slipImage: stampedSlip,
    orNo: "OR-0046510",
    verifiedAt: daysAgo(19, 10, 0),
    claimedAt: daysAgo(18, 13, 0),
  }),
  mk(117, daysAgo(32, 14, 40), demoUser, {
    status: "cancelled",
    cancelReason: "Not paid within 3 days",
    items: [line("book-rph", "Standard")],
  }),
];
