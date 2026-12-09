import { describe, expect, it } from "vitest";
import { emailRule, requiredRule } from "@/utils/validation";

describe("requiredRule", () => {
  const rule = requiredRule("Campo obrigatório");

  it("aceita string preenchida", () => {
    expect(rule("ok")).toBe(true);
  });

  it("rejeita string vazia ou só espaços", () => {
    expect(rule("")).toBe("Campo obrigatório");
    expect(rule("   ")).toBe("Campo obrigatório");
  });

  it("rejeita null e undefined", () => {
    expect(rule(null)).toBe("Campo obrigatório");
    expect(rule(undefined)).toBe("Campo obrigatório");
  });

  it("aceita número e boolean truthy", () => {
    expect(rule(0)).toBe(true);
    expect(rule(false)).toBe(true);
  });
});

describe("emailRule", () => {
  const rule = emailRule();

  it("aceita e-mail válido", () => {
    expect(rule("admin@spa-base.test")).toBe(true);
  });

  it("pede e-mail quando vazio", () => {
    expect(rule("")).toBe("Informe o e-mail");
    expect(rule("   ")).toBe("Informe o e-mail");
  });

  it("rejeita e-mail inválido", () => {
    expect(rule("invalido")).toBe("Informe um e-mail válido");
    expect(rule("a@b")).toBe("Informe um e-mail válido");
  });

  it("respeita mensagem customizada", () => {
    const custom = emailRule("E-mail inválido");
    expect(custom("x")).toBe("E-mail inválido");
  });
});
