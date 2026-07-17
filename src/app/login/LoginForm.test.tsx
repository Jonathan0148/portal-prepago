// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LoginForm } from "./LoginForm";

const pushMock = vi.fn();
const refreshMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock, refresh: refreshMock }),
}));

const setCardNumberMock = vi.fn();
vi.mock("@/contexts/CardNumberContext", () => ({
  useCardNumber: () => ({ cardNumber: null, setCardNumber: setCardNumberMock, clearCardNumber: vi.fn() }),
}));

describe("LoginForm", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    pushMock.mockClear();
    refreshMock.mockClear();
    setCardNumberMock.mockClear();
  });

  it("muestra errores de validacion sin llamar a la API si los campos son invalidos", async () => {
    const fetchSpy = vi.spyOn(global, "fetch");
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.click(screen.getByRole("button", { name: /ingresar/i }));

    expect(await screen.findAllByText(/requerido/i)).not.toHaveLength(0);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("en login exitoso, guarda el numero de tarjeta en memoria y navega al dashboard", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ authenticated: true, cardNumberMasked: "3456" }),
    } as Response);

    const user = userEvent.setup();
    render(<LoginForm />);

    await user.selectOptions(screen.getByLabelText(/tipo de documento/i), "01");
    await user.type(screen.getByLabelText(/numero de documento/i), "12345678");
    await user.type(screen.getByLabelText(/numero de tarjeta/i), "1234567890123456");
    await user.click(screen.getByLabelText(/tratamiento de datos personales/i));
    await user.click(screen.getByLabelText(/terminos y condiciones/i));
    await user.click(screen.getByRole("button", { name: /ingresar/i }));

    await waitFor(() => expect(pushMock).toHaveBeenCalledWith("/dashboard"));
    expect(setCardNumberMock).toHaveBeenCalledWith("1234567890123456");
  });

  it("en login invalido, muestra el mensaje del ApiErrorResponse", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      ok: false,
      json: async () => ({
        code: "PORTAL-401",
        message: "Credenciales invalidas.",
        correlationId: "corr-1",
        timestamp: new Date().toISOString(),
      }),
    } as Response);

    const user = userEvent.setup();
    render(<LoginForm />);

    await user.selectOptions(screen.getByLabelText(/tipo de documento/i), "01");
    await user.type(screen.getByLabelText(/numero de documento/i), "12345678");
    await user.type(screen.getByLabelText(/numero de tarjeta/i), "1234567890123456");
    await user.click(screen.getByLabelText(/tratamiento de datos personales/i));
    await user.click(screen.getByLabelText(/terminos y condiciones/i));
    await user.click(screen.getByRole("button", { name: /ingresar/i }));

    expect(await screen.findByText(/credenciales invalidas/i)).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();
  });
});
