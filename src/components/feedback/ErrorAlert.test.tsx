// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ErrorAlert } from "./ErrorAlert";

describe("ErrorAlert", () => {
  it("muestra el mensaje y el correlationId del ApiErrorResponse", () => {
    render(
      <ErrorAlert
        error={{
          code: "PORTAL-503",
          message: "El servicio no esta disponible en este momento.",
          correlationId: "corr-abc-123",
          timestamp: new Date().toISOString(),
        }}
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("El servicio no esta disponible en este momento.");
    expect(screen.getByText(/corr-abc-123/)).toBeInTheDocument();
  });

  it("nunca muestra detalles tecnicos crudos", () => {
    render(
      <ErrorAlert
        error={{
          code: "PORTAL-500",
          message: "Ocurrio un error inesperado, intente nuevamente.",
          correlationId: "corr-2",
          timestamp: new Date().toISOString(),
        }}
      />,
    );

    expect(screen.queryByText(/Exception|stack|java\./i)).not.toBeInTheDocument();
  });
});
