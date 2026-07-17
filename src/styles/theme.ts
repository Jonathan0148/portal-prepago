import { createTheme } from "@mui/material/styles";

/**
 * Paleta e identidad visual reutilizadas del frontend legacy (prepaid-baas-front-1): azul
 * corporativo #00305B, acento amarillo #FFDE00, botones tipo pildora (borderRadius 30).
 */
export const theme = createTheme({
  palette: {
    primary: {
      main: "#00305B",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#FFDE00",
      contrastText: "#00305B",
    },
    background: {
      default: "#F4F6F8",
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 30,
          textTransform: "none",
          fontWeight: 600,
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        fullWidth: true,
      },
    },
  },
});
