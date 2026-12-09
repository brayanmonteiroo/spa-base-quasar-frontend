import { describe, expect, it } from "vitest";
import { userInitials } from "@/utils/user-initials";

describe("userInitials", () => {
  it("retorna ? para nome vazio", () => {
    expect(userInitials(null)).toBe("?");
    expect(userInitials(undefined)).toBe("?");
    expect(userInitials("")).toBe("?");
    expect(userInitials("   ")).toBe("?");
  });

  it("usa a primeira letra para nome único", () => {
    expect(userInitials("Brayan")).toBe("B");
  });

  it("usa primeira e última letra para nome completo", () => {
    expect(userInitials("Brayan Monteiro")).toBe("BM");
    expect(userInitials("Ana Maria Silva")).toBe("AS");
  });

  it("ignora espaços extras", () => {
    expect(userInitials("  Brayan   Monteiro  ")).toBe("BM");
  });
});
