
import { apiRequest, setAuthToken } from "./api";
import type { Campus, User } from "../data";

type BackendUser = {
  id: string;
  studentNo: string | null;
  firstName: string;
  middleName: string | null;
  lastName: string;
  email: string;
  campus: "PASIG" | "MANDALUYONG" | null;
  college: string | null;
  program: string | null;
  role: "STUDENT" | "STAFF";
};

type AuthResponse = {
  success: boolean;
  message: string;
  data: {
    user: BackendUser;
    token: string;
  };
};

export type RegisterData = {
  firstName: string;
  middleName: string;
  lastName: string;
  studentNo: string;
  email: string;
  password: string;
  campus: Campus;
  college: string;
  program: string;
};

function convertUser(user: BackendUser): User {
  return {
    id: user.id,
    studentNo: user.studentNo ?? "",
    firstName: user.firstName,
    middleName: user.middleName ?? "",
    lastName: user.lastName,
    email: user.email,
    campus:
      user.campus === "MANDALUYONG"
        ? "Mandaluyong"
        : "Pasig",
    college: user.college ?? "",
    program: user.program ?? "",
    role: user.role,
  };
}

export async function registerStudent(data: RegisterData): Promise<User> {
  const response = await apiRequest<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      ...data,
      campus: data.campus.toUpperCase(),
    }),
  });

  setAuthToken(response.data.token);

  return convertUser(response.data.user);
}

export async function loginStudent(
  email: string,
  password: string
): Promise<User> {
  const response = await apiRequest<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  if (response.data.user.role !== "STUDENT") {
    throw new Error("This account is not authorized for student login.");
  }

  setAuthToken(response.data.token);

  return convertUser(response.data.user);
}

export async function loginStaff(
  email: string,
  password: string
): Promise<User> {
  const response = await apiRequest<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  if (response.data.user.role !== "STAFF") {
    throw new Error("This account is not authorized for staff login.");
  }

  setAuthToken(response.data.token);

  return convertUser(response.data.user);
}

export async function getCurrentUser(): Promise<User> {
  const response = await apiRequest<{
    success: boolean;
    message: string;
    data: { user: BackendUser };
  }>("/auth/me");

  return convertUser(response.data.user);
}
