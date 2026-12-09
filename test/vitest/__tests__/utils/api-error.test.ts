import axios from "axios";
import { describe, expect, it } from "vitest";
import { getApiErrorMessage } from "@/utils/api-error";

describe("getApiErrorMessage", () => {
  it("retorna fallback para erro não-Axios", () => {
    expect(getApiErrorMessage(new Error("boom"))).toBe(
      "Ocorreu um erro inesperado. Tente novamente."
    );
    expect(getApiErrorMessage("x", "Custom")).toBe("Custom");
  });

  it("prioriza o primeiro erro de validação", () => {
    const error = new axios.AxiosError(
      "Request failed",
      "422",
      undefined,
      undefined,
      {
        status: 422,
        statusText: "Unprocessable Entity",
        headers: {},
        config: { headers: new axios.AxiosHeaders() },
        data: {
          message: "The given data was invalid.",
          errors: {
            email: ["Informe um e-mail válido"],
            password: ["Senha obrigatória"]
          }
        }
      }
    );

    expect(getApiErrorMessage(error)).toBe("Informe um e-mail válido");
  });

  it("usa message quando não há errors", () => {
    const error = new axios.AxiosError(
      "Request failed",
      "401",
      undefined,
      undefined,
      {
        status: 401,
        statusText: "Unauthorized",
        headers: {},
        config: { headers: new axios.AxiosHeaders() },
        data: { message: "Credenciais inválidas" }
      }
    );

    expect(getApiErrorMessage(error)).toBe("Credenciais inválidas");
  });

  it("cai no fallback quando a resposta não traz mensagem", () => {
    const error = new axios.AxiosError(
      "Network Error",
      "ERR_NETWORK",
      undefined,
      undefined,
      {
        status: 500,
        statusText: "Server Error",
        headers: {},
        config: { headers: new axios.AxiosHeaders() },
        data: {}
      }
    );

    expect(getApiErrorMessage(error, "Falha na API")).toBe("Falha na API");
  });
});
