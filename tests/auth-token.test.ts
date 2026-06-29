import { describe, it, expect, vi, beforeEach } from "vitest";

// Mockeamos el verificador de JWT y la sesión por cookie para probar getAuthedUser
// sin tocar NextAuth ni la base. Así validamos la LÓGICA de la auth dual (bearer
// app vs cookie web) que ahora comparten todos los endpoints de escritura.
vi.mock("next-auth/jwt", () => ({
  encode: vi.fn(),
  decode: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({
  getCurrentUser: vi.fn(),
}));

import { parseBearer, getAuthedUser } from "@/lib/auth-token";
import { decode } from "next-auth/jwt";
import { getCurrentUser } from "@/lib/auth";

const decodeMock = vi.mocked(decode);
const getCurrentUserMock = vi.mocked(getCurrentUser);

function reqWith(authHeader?: string): Request {
  const headers = new Headers();
  if (authHeader) headers.set("authorization", authHeader);
  return new Request("https://www.apptrato.com/api/test", { method: "POST", headers });
}

describe("parseBearer", () => {
  it("extrae el token de un header Bearer", () => {
    expect(parseBearer("Bearer abc.def.ghi")).toBe("abc.def.ghi");
  });
  it("es case-insensitive y tolera espacios extra", () => {
    expect(parseBearer("bearer   xyz")).toBe("xyz");
    expect(parseBearer("  Bearer tok  ")).toBe("tok");
  });
  it("null si no hay header, está vacío, o no es Bearer", () => {
    expect(parseBearer(null)).toBeNull();
    expect(parseBearer(undefined)).toBeNull();
    expect(parseBearer("")).toBeNull();
    expect(parseBearer("Basic abc")).toBeNull();
    expect(parseBearer("Bearer")).toBeNull();
  });
});

describe("getAuthedUser (auth dual: bearer app o cookie web)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("con Bearer válido devuelve el usuario del token y NO consulta la cookie", async () => {
    decodeMock.mockResolvedValue({
      id: "u1",
      name: "Ana",
      email: "ana@x.com",
      role: "USER",
      verification: "VERIFIED",
      emailVerified: true,
      deletionScheduledFor: null,
    } as never);

    const user = await getAuthedUser(reqWith("Bearer good.token"));

    expect(user?.id).toBe("u1");
    expect(user?.verification).toBe("VERIFIED");
    // Clave: con token válido no se cae a la sesión web.
    expect(getCurrentUserMock).not.toHaveBeenCalled();
  });

  it("sin Authorization cae a la sesión por cookie (web idéntica)", async () => {
    getCurrentUserMock.mockResolvedValue({ id: "web1", verification: "VERIFIED" } as never);

    const user = await getAuthedUser(reqWith());

    expect(user?.id).toBe("web1");
    expect(decodeMock).not.toHaveBeenCalled();
    expect(getCurrentUserMock).toHaveBeenCalledTimes(1);
  });

  it("con Bearer inválido/vencido (decode falla) cae a la cookie", async () => {
    decodeMock.mockRejectedValue(new Error("token inválido"));
    getCurrentUserMock.mockResolvedValue({ id: "web2" } as never);

    const user = await getAuthedUser(reqWith("Bearer bad.token"));

    expect(user?.id).toBe("web2");
    expect(getCurrentUserMock).toHaveBeenCalledTimes(1);
  });

  it("con token decodificable pero sin id cae a la cookie (y null si tampoco hay)", async () => {
    decodeMock.mockResolvedValue({} as never);
    getCurrentUserMock.mockResolvedValue(null);

    const user = await getAuthedUser(reqWith("Bearer empty.token"));

    expect(user).toBeNull();
    expect(getCurrentUserMock).toHaveBeenCalledTimes(1);
  });
});
